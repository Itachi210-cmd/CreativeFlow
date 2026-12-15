import { afterEach, describe, it, mock } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import jwt from 'jsonwebtoken';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-key';

const { default: app } = await import('../app.js');
const { User, ROLES } = await import('../models/User.js');
const { roleMiddleware } = await import('../middleware/role.js');
const { seedUsers, DEFAULT_SEED_USERS } = await import('../seed/seedUsers.js');

afterEach(() => {
  mock.restoreAll();
});

describe('Phase 0: Health check', () => {
  it('GET /api/health returns 200 and service status', async () => {
    const res = await request(app).get('/api/health');

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.service, 'creativeflow-api');
    assert.ok(res.body.timestamp);
  });

  it('GET /api/unknown returns 404 in standard error format', async () => {
    const res = await request(app).get('/api/unknown');

    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
    assert.equal(res.body.code, 'NOT_FOUND');
  });
});

describe('Phase 1: User model & password security', () => {
  it('hashes password before save and verifies via comparePassword', async () => {
    const user = new User({
      name: 'Test Admin',
      email: 'ADMIN@CreativeFlow.dev',
      password: 'Password123!',
      role: ROLES.ADMIN,
    });

    assert.equal(user.email, 'admin@creativeflow.dev');

    // Run pre-save hashing hook directly without needing a live DB connection
    await new Promise((resolve, reject) => {
      user.$__schema.s.hooks.execPre('save', user, [], (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    assert.notEqual(user.password, 'Password123!');
    assert.ok(user.password.startsWith('$2'));
    assert.equal(await user.comparePassword('Password123!'), true);
    assert.equal(await user.comparePassword('WrongPassword'), false);

    const json = user.toJSON();
    assert.equal(json.password, undefined);
    assert.equal(json.role, 'ADMIN');
  });
});

describe('Phase 1: Authentication API', () => {
  it('POST /api/auth/login returns 400 on invalid payload', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'not-an-email',
      password: '',
    });

    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.code, 'VALIDATION_ERROR');
  });

  it('POST /api/auth/login returns 401 when user is not found', async () => {
    mock.method(User, 'findOne', () => ({
      select: async () => null,
    }));

    const res = await request(app).post('/api/auth/login').send({
      email: 'missing@creativeflow.dev',
      password: 'Password123!',
    });

    assert.equal(res.status, 401);
    assert.equal(res.body.code, 'INVALID_CREDENTIALS');
  });

  it('POST /api/auth/login returns 403 when account is inactive', async () => {
    const inactiveUser = new User({
      name: 'Inactive User',
      email: 'inactive@creativeflow.dev',
      password: 'Password123!',
      role: ROLES.SME,
      isActive: false,
    });

    mock.method(User, 'findOne', () => ({
      select: async () => inactiveUser,
    }));

    const res = await request(app).post('/api/auth/login').send({
      email: 'inactive@creativeflow.dev',
      password: 'Password123!',
    });

    assert.equal(res.status, 403);
    assert.equal(res.body.code, 'ACCOUNT_INACTIVE');
  });

  it('POST /api/auth/login returns JWT and sanitized user for valid credentials', async () => {
    const user = new User({
      name: 'Alex Morgan (Admin)',
      email: 'admin@creativeflow.dev',
      password: 'Password123!',
      role: ROLES.ADMIN,
    });

    mock.method(user, 'comparePassword', async (pwd) => pwd === 'Password123!');
    mock.method(User, 'findOne', () => ({
      select: async () => user,
    }));

    const res = await request(app).post('/api/auth/login').send({
      email: 'admin@creativeflow.dev',
      password: 'Password123!',
    });

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(res.body.token);
    assert.equal(res.body.user.email, 'admin@creativeflow.dev');
    assert.equal(res.body.user.role, 'ADMIN');
    assert.equal(res.body.user.password, undefined);

    const decoded = jwt.verify(res.body.token, process.env.JWT_SECRET);
    assert.equal(decoded.id, user._id.toString());
    assert.equal(decoded.role, 'ADMIN');
  });

  it('GET /api/auth/me returns 401 without Authorization header', async () => {
    const res = await request(app).get('/api/auth/me');

    assert.equal(res.status, 401);
    assert.equal(res.body.code, 'UNAUTHORIZED');
  });

  it('GET /api/auth/me returns 200 with authenticated user when token is valid', async () => {
    const user = new User({
      name: 'Samira Patel (SME)',
      email: 'sme@creativeflow.dev',
      password: 'Password123!',
      role: ROLES.SME,
    });

    const token = jwt.sign({ id: user._id.toString(), role: user.role }, process.env.JWT_SECRET, {
      expiresIn: '1h',
    });

    mock.method(User, 'findById', async (id) => (id === user._id.toString() ? user : null));

    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.user.email, 'sme@creativeflow.dev');
    assert.equal(res.body.user.role, 'SME');
  });
});

describe('Phase 1: Role middleware & Seed script', () => {
  it('roleMiddleware permits allowed role and blocks disallowed role with 403', () => {
    const adminOnly = roleMiddleware(ROLES.ADMIN);

    let allowedErr;
    adminOnly({ user: { role: ROLES.ADMIN } }, {}, (err) => {
      allowedErr = err;
    });
    assert.equal(allowedErr, undefined);

    let deniedErr;
    adminOnly({ user: { role: ROLES.DES } }, {}, (err) => {
      deniedErr = err;
    });
    assert.equal(deniedErr.statusCode, 403);
    assert.equal(deniedErr.code, 'FORBIDDEN');
  });

  it('seedUsers creates missing users and skips existing ones idempotently', async () => {
    mock.method(User, 'findOne', ({ email }) => ({
      select: async () =>
        email === DEFAULT_SEED_USERS[0].email
          ? {
              name: DEFAULT_SEED_USERS[0].name,
              email,
              role: ROLES.ADMIN,
              isActive: true,
              comparePassword: async () => true,
              save: async () => {},
            }
          : null,
    }));
    mock.method(User, 'create', async (data) => ({
      email: data.email.toLowerCase(),
      role: data.role,
    }));

    const results = await seedUsers();

    assert.equal(results.length, 3);
    assert.deepEqual(
      results.map((r) => r.status),
      ['exists', 'created', 'created']
    );
  });
});
