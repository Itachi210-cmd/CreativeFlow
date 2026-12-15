import { afterEach, describe, it, mock } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import jwt from 'jsonwebtoken';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-key';

const { default: app } = await import('../app.js');
const { User, ROLES } = await import('../models/User.js');
const { Task, TASK_STATUSES } = await import('../models/Task.js');
const { assertCanEditReferences, assertTaskReadAccess, createInitialTaskData, transitionTask } =
  await import('../services/workflowService.js');

afterEach(() => {
  mock.restoreAll();
});

function makeUser(role, name = `${role} User`) {
  return new User({
    _id: new mongoose.Types.ObjectId(),
    name,
    email: `${role.toLowerCase()}-${Math.random().toString(36).slice(2, 6)}@test.com`,
    password: 'Password123',
    role,
    isActive: true,
  });
}

function signFor(user) {
  return jwt.sign({ id: user._id.toString(), role: user.role }, process.env.JWT_SECRET, {
    expiresIn: '1h',
  });
}

describe('Phase 2: workflowService state machine', () => {
  it('runs full reference loop CREATED -> SUBMIT -> REJECT -> RESUBMIT -> APPROVE -> DESIGN_IN_PROGRESS', () => {
    const admin = makeUser(ROLES.ADMIN);
    const sme = makeUser(ROLES.SME);
    const designer = makeUser(ROLES.DES);

    const task = new Task(
      createInitialTaskData({
        title: 'Campaign Carousel',
        description: 'Launch carousel brief',
        assignedSME: sme._id,
        createdBy: admin._id,
      })
    );

    assert.equal(task.status, TASK_STATUSES.CREATED);
    assert.equal(task.history.length, 1);

    task.references.push({ type: 'link', url: 'https://example.com/ref-1', note: 'Layout' });
    transitionTask({ task, targetStatus: TASK_STATUSES.REFERENCE_SUBMITTED, actorUser: sme });
    assert.equal(task.status, TASK_STATUSES.REFERENCE_SUBMITTED);

    transitionTask({
      task,
      targetStatus: TASK_STATUSES.REFERENCE_REJECTED,
      actorUser: admin,
      reason: 'Need mobile-first examples',
    });
    assert.equal(task.status, TASK_STATUSES.REFERENCE_REJECTED);
    assert.equal(task.referenceRejectionReason, 'Need mobile-first examples');

    task.references.push({ type: 'image', url: 'https://example.com/ref-2.png', note: 'Mobile' });
    transitionTask({ task, targetStatus: TASK_STATUSES.REFERENCE_SUBMITTED, actorUser: sme });
    assert.equal(task.status, TASK_STATUSES.REFERENCE_SUBMITTED);

    transitionTask({ task, targetStatus: TASK_STATUSES.REFERENCE_APPROVED, actorUser: admin });
    assert.equal(task.status, TASK_STATUSES.REFERENCE_APPROVED);
    assert.equal(task.referenceRejectionReason, '');

    transitionTask({
      task,
      targetStatus: TASK_STATUSES.DESIGN_IN_PROGRESS,
      actorUser: admin,
      assignedDesigner: designer._id,
    });
    assert.equal(task.status, TASK_STATUSES.DESIGN_IN_PROGRESS);
    assert.equal(task.assignedDesigner.toString(), designer._id.toString());
    assert.equal(task.history.length, 6);
  });

  it('rejects invalid transitions with 409 INVALID_TRANSITION', () => {
    const admin = makeUser(ROLES.ADMIN);
    const sme = makeUser(ROLES.SME);
    const designer = makeUser(ROLES.DES);

    const task = new Task(
      createInitialTaskData({
        title: 'Skip Check',
        description: 'Should fail',
        assignedSME: sme._id,
        createdBy: admin._id,
      })
    );

    assert.throws(
      () =>
        transitionTask({
          task,
          targetStatus: TASK_STATUSES.DESIGN_IN_PROGRESS,
          actorUser: admin,
          assignedDesigner: designer._id,
        }),
      (err) => err.statusCode === 409 && err.code === 'INVALID_TRANSITION'
    );
  });

  it('enforces role and ownership checks with 403 FORBIDDEN', () => {
    const admin = makeUser(ROLES.ADMIN);
    const smeOwner = makeUser(ROLES.SME, 'Owner SME');
    const otherSme = makeUser(ROLES.SME, 'Other SME');

    const task = new Task(
      createInitialTaskData({
        title: 'Ownership Test',
        description: 'Brief',
        assignedSME: smeOwner._id,
        createdBy: admin._id,
      })
    );
    task.references.push({ type: 'link', url: 'https://example.com/1' });

    assert.throws(
      () =>
        transitionTask({
          task,
          targetStatus: TASK_STATUSES.REFERENCE_SUBMITTED,
          actorUser: otherSme,
        }),
      (err) => err.statusCode === 403 && err.code === 'FORBIDDEN'
    );

    assert.throws(
      () => assertCanEditReferences(task, otherSme),
      (err) => err.statusCode === 403 && err.code === 'FORBIDDEN'
    );

    assert.throws(
      () => assertTaskReadAccess(task, otherSme),
      (err) => err.statusCode === 403 && err.code === 'FORBIDDEN'
    );
  });

  it('requires rejection reason and at least one reference before submit (400)', () => {
    const admin = makeUser(ROLES.ADMIN);
    const sme = makeUser(ROLES.SME);

    const task = new Task(
      createInitialTaskData({
        title: 'Validation Test',
        description: 'Brief',
        assignedSME: sme._id,
        createdBy: admin._id,
      })
    );

    assert.throws(
      () =>
        transitionTask({
          task,
          targetStatus: TASK_STATUSES.REFERENCE_SUBMITTED,
          actorUser: sme,
        }),
      (err) => err.statusCode === 400 && err.code === 'VALIDATION_ERROR'
    );

    task.references.push({ type: 'link', url: 'https://example.com/ref' });
    transitionTask({ task, targetStatus: TASK_STATUSES.REFERENCE_SUBMITTED, actorUser: sme });

    assert.throws(
      () =>
        transitionTask({
          task,
          targetStatus: TASK_STATUSES.REFERENCE_REJECTED,
          actorUser: admin,
          reason: '   ',
        }),
      (err) => err.statusCode === 400 && err.code === 'VALIDATION_ERROR'
    );
  });
});

describe('Phase 2: Users & Tasks HTTP validation and RBAC', () => {
  it('GET /api/users?role=SME returns 403 for non-admin and 200 for admin', async () => {
    const admin = makeUser(ROLES.ADMIN);
    const sme = makeUser(ROLES.SME);

    mock.method(User, 'findById', async (id) => {
      if (id === admin._id.toString()) return admin;
      if (id === sme._id.toString()) return sme;
      return null;
    });
    mock.method(User, 'find', () => ({
      sort: async () => [sme],
    }));

    const forbiddenRes = await request(app)
      .get('/api/users?role=SME')
      .set('Authorization', `Bearer ${signFor(sme)}`);
    assert.equal(forbiddenRes.status, 403);
    assert.equal(forbiddenRes.body.code, 'FORBIDDEN');

    const okRes = await request(app)
      .get('/api/users?role=SME')
      .set('Authorization', `Bearer ${signFor(admin)}`);
    assert.equal(okRes.status, 200);
    assert.equal(okRes.body.users.length, 1);
    assert.equal(okRes.body.users[0].role, 'SME');
  });

  it('POST /api/tasks rejects SME callers with 403 and invalid payloads with 400', async () => {
    const admin = makeUser(ROLES.ADMIN);
    const sme = makeUser(ROLES.SME);

    mock.method(User, 'findById', async (id) => {
      if (id === admin._id.toString()) return admin;
      if (id === sme._id.toString()) return sme;
      return null;
    });

    const forbiddenRes = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${signFor(sme)}`)
      .send({ title: 'T', description: 'D', assignedSME: sme._id.toString() });
    assert.equal(forbiddenRes.status, 403);

    const badRes = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${signFor(admin)}`)
      .send({ title: '', description: '', assignedSME: 'not-an-id' });
    assert.equal(badRes.status, 400);
    assert.equal(badRes.body.code, 'VALIDATION_ERROR');
  });

  it('PUT /api/tasks/:id/references validates URLs and rejects invalid task IDs with 400', async () => {
    const sme = makeUser(ROLES.SME);
    mock.method(User, 'findById', async () => sme);

    const badUrlRes = await request(app)
      .put(`/api/tasks/${new mongoose.Types.ObjectId().toString()}/references`)
      .set('Authorization', `Bearer ${signFor(sme)}`)
      .send({ references: [{ type: 'link', url: 'ftp://invalid.example.com' }] });
    assert.equal(badUrlRes.status, 400);

    const badIdRes = await request(app)
      .get('/api/tasks/not-a-valid-objectid')
      .set('Authorization', `Bearer ${signFor(sme)}`);
    assert.equal(badIdRes.status, 400);
    assert.equal(badIdRes.body.code, 'INVALID_ID');
  });
});
