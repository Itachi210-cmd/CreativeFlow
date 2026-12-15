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
const { createInitialTaskData, serializeTaskForRole, transitionTask } =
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

describe('Phase 3 & 4: workflowService creative & final approval transitions', () => {
  it('completes full lifecycle with SME and Admin rejection loops and clears stale reasons', () => {
    const admin = makeUser(ROLES.ADMIN);
    const sme = makeUser(ROLES.SME);
    const designer = makeUser(ROLES.DES);

    const task = new Task(
      createInitialTaskData({
        title: 'Full Lifecycle Post',
        description: 'End-to-end workflow test',
        assignedSME: sme._id,
        createdBy: admin._id,
      })
    );

    task.references.push({ type: 'link', url: 'https://example.com/ref' });
    transitionTask({ task, targetStatus: TASK_STATUSES.REFERENCE_SUBMITTED, actorUser: sme });
    transitionTask({ task, targetStatus: TASK_STATUSES.REFERENCE_APPROVED, actorUser: admin });
    transitionTask({
      task,
      targetStatus: TASK_STATUSES.DESIGN_IN_PROGRESS,
      actorUser: admin,
      assignedDesigner: designer._id,
    });

    // Designer submits v1
    transitionTask({
      task,
      targetStatus: TASK_STATUSES.DESIGN_SUBMITTED,
      actorUser: designer,
      creative: { type: 'image', url: 'https://example.com/v1.png', note: 'First draft' },
    });
    assert.equal(task.status, TASK_STATUSES.DESIGN_SUBMITTED);
    assert.equal(task.creatives.length, 1);
    assert.equal(task.creatives[0].version, 1);

    // SME rejects -> DESIGN_REJECTED_BY_SME
    transitionTask({
      task,
      targetStatus: TASK_STATUSES.DESIGN_REJECTED_BY_SME,
      actorUser: sme,
      reason: 'Increase headline contrast',
    });
    assert.equal(task.status, TASK_STATUSES.DESIGN_REJECTED_BY_SME);
    assert.equal(task.smeRejectionReason, 'Increase headline contrast');

    // Designer resubmits v2 -> clears smeRejectionReason
    transitionTask({
      task,
      targetStatus: TASK_STATUSES.DESIGN_SUBMITTED,
      actorUser: designer,
      creative: { type: 'image', url: 'https://example.com/v2.png', note: 'Higher contrast' },
    });
    assert.equal(task.status, TASK_STATUSES.DESIGN_SUBMITTED);
    assert.equal(task.creatives.length, 2);
    assert.equal(task.creatives[1].version, 2);
    assert.equal(task.smeRejectionReason, '');

    // SME approves -> SME_APPROVED
    transitionTask({ task, targetStatus: TASK_STATUSES.SME_APPROVED, actorUser: sme });
    assert.equal(task.status, TASK_STATUSES.SME_APPROVED);

    // Admin rejects -> DESIGN_REJECTED_BY_ADMIN
    transitionTask({
      task,
      targetStatus: TASK_STATUSES.DESIGN_REJECTED_BY_ADMIN,
      actorUser: admin,
      reason: 'Use updated Q4 logo',
    });
    assert.equal(task.status, TASK_STATUSES.DESIGN_REJECTED_BY_ADMIN);
    assert.equal(task.adminRejectionReason, 'Use updated Q4 logo');

    // Designer resubmits v3 -> clears adminRejectionReason
    transitionTask({
      task,
      targetStatus: TASK_STATUSES.DESIGN_SUBMITTED,
      actorUser: designer,
      creative: { type: 'pdf', url: 'https://example.com/v3.pdf', note: 'Updated Q4 logo' },
    });
    assert.equal(task.creatives.length, 3);
    assert.equal(task.creatives[2].version, 3);
    assert.equal(task.adminRejectionReason, '');

    // SME approves -> SME_APPROVED
    transitionTask({ task, targetStatus: TASK_STATUSES.SME_APPROVED, actorUser: sme });
    assert.equal(task.status, TASK_STATUSES.SME_APPROVED);

    // Admin approves -> COMPLETED + completedAt
    transitionTask({ task, targetStatus: TASK_STATUSES.COMPLETED, actorUser: admin });
    assert.equal(task.status, TASK_STATUSES.COMPLETED);
    assert.ok(task.completedAt instanceof Date);
    assert.equal(task.history.length, 12);
  });

  it('blocks non-owner designer, wrong role, and invalid status transitions', () => {
    const admin = makeUser(ROLES.ADMIN);
    const sme = makeUser(ROLES.SME);
    const assignedDes = makeUser(ROLES.DES, 'Assigned Designer');
    const otherDes = makeUser(ROLES.DES, 'Other Designer');

    const task = new Task(
      createInitialTaskData({
        title: 'Guard Check',
        description: 'Brief',
        assignedSME: sme._id,
        createdBy: admin._id,
      })
    );
    task.references.push({ type: 'link', url: 'https://example.com/ref' });
    transitionTask({ task, targetStatus: TASK_STATUSES.REFERENCE_SUBMITTED, actorUser: sme });
    transitionTask({ task, targetStatus: TASK_STATUSES.REFERENCE_APPROVED, actorUser: admin });
    transitionTask({
      task,
      targetStatus: TASK_STATUSES.DESIGN_IN_PROGRESS,
      actorUser: admin,
      assignedDesigner: assignedDes._id,
    });

    // Non-owner designer -> 403
    assert.throws(
      () =>
        transitionTask({
          task,
          targetStatus: TASK_STATUSES.DESIGN_SUBMITTED,
          actorUser: otherDes,
          creative: { type: 'link', url: 'https://example.com/x' },
        }),
      (err) => err.statusCode === 403 && err.code === 'FORBIDDEN'
    );

    // Admin cannot complete directly from DESIGN_IN_PROGRESS -> 409
    assert.throws(
      () =>
        transitionTask({
          task,
          targetStatus: TASK_STATUSES.COMPLETED,
          actorUser: admin,
        }),
      (err) => err.statusCode === 409 && err.code === 'INVALID_TRANSITION'
    );

    // Submit creative, then verify Admin cannot skip SME review -> 409
    transitionTask({
      task,
      targetStatus: TASK_STATUSES.DESIGN_SUBMITTED,
      actorUser: assignedDes,
      creative: { type: 'link', url: 'https://example.com/c1' },
    });
    assert.throws(
      () =>
        transitionTask({
          task,
          targetStatus: TASK_STATUSES.COMPLETED,
          actorUser: admin,
        }),
      (err) => err.statusCode === 409 && err.code === 'INVALID_TRANSITION'
    );
  });

  it('hides unapproved references from Designer while exposing approved references', () => {
    const admin = makeUser(ROLES.ADMIN);
    const sme = makeUser(ROLES.SME);

    const task = new Task(
      createInitialTaskData({
        title: 'Visibility Test',
        description: 'Brief',
        assignedSME: sme._id,
        createdBy: admin._id,
      })
    );
    task.references.push({ type: 'link', url: 'https://example.com/unapproved' });

    const desBeforeApproval = serializeTaskForRole(task, ROLES.DES);
    assert.deepEqual(desBeforeApproval.references, []);

    const smeBeforeApproval = serializeTaskForRole(task, ROLES.SME);
    assert.equal(smeBeforeApproval.references.length, 1);

    transitionTask({ task, targetStatus: TASK_STATUSES.REFERENCE_SUBMITTED, actorUser: sme });
    transitionTask({ task, targetStatus: TASK_STATUSES.REFERENCE_APPROVED, actorUser: admin });

    const desAfterApproval = serializeTaskForRole(task, ROLES.DES);
    assert.equal(desAfterApproval.references.length, 1);
  });
});

describe('Phase 3 & 4: Creative & Review HTTP validation and RBAC', () => {
  it('POST /api/tasks/:id/creative/submit rejects non-DES with 403 and invalid URL with 400', async () => {
    const sme = makeUser(ROLES.SME);
    const des = makeUser(ROLES.DES);

    mock.method(User, 'findById', async (id) => {
      if (id === sme._id.toString()) return sme;
      if (id === des._id.toString()) return des;
      return null;
    });

    const taskId = new mongoose.Types.ObjectId().toString();

    const forbiddenRes = await request(app)
      .post(`/api/tasks/${taskId}/creative/submit`)
      .set('Authorization', `Bearer ${signFor(sme)}`)
      .send({ type: 'image', url: 'https://example.com/a.png' });
    assert.equal(forbiddenRes.status, 403);

    const badUrlRes = await request(app)
      .post(`/api/tasks/${taskId}/creative/submit`)
      .set('Authorization', `Bearer ${signFor(des)}`)
      .send({ type: 'image', url: 'not-a-url' });
    assert.equal(badUrlRes.status, 400);
    assert.equal(badUrlRes.body.code, 'VALIDATION_ERROR');
  });

  it('POST /api/tasks/:id/creative/sme-review and admin-review enforce role RBAC (403)', async () => {
    const sme = makeUser(ROLES.SME);
    const des = makeUser(ROLES.DES);

    mock.method(User, 'findById', async (id) => {
      if (id === sme._id.toString()) return sme;
      if (id === des._id.toString()) return des;
      return null;
    });

    const taskId = new mongoose.Types.ObjectId().toString();

    const desOnSmeReview = await request(app)
      .post(`/api/tasks/${taskId}/creative/sme-review`)
      .set('Authorization', `Bearer ${signFor(des)}`)
      .send({ decision: 'APPROVE' });
    assert.equal(desOnSmeReview.status, 403);

    const smeOnAdminReview = await request(app)
      .post(`/api/tasks/${taskId}/creative/admin-review`)
      .set('Authorization', `Bearer ${signFor(sme)}`)
      .send({ decision: 'APPROVE' });
    assert.equal(smeOnAdminReview.status, 403);
  });
});
