import { afterEach, describe, it, mock } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import jwt from 'jsonwebtoken';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-key';

const { default: app } = await import('../app.js');
const { User, ROLES } = await import('../models/User.js');
const { sanitizeNoSql } = await import('../middleware/sanitize.js');
const { errorHandler } = await import('../middleware/errorHandler.js');

afterEach(() => {
  mock.restoreAll();
});

function makeUser(role) {
  return new User({
    _id: new mongoose.Types.ObjectId(),
    name: `${role} User`,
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

describe('Phase 5: Security & Validation Hardening', () => {
  it('sanitizeNoSql strips $ operators and dotted keys recursively', () => {
    const req = {
      body: {
        email: 'user@test.com',
        $gt: '',
        nested: { $ne: 'x', 'a.b': 'y', ok: 'clean' },
      },
      query: { $where: '1==1', role: 'SME' },
      params: { id: '123' },
    };

    let nextCalled = false;
    sanitizeNoSql(req, {}, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, true);
    assert.equal(req.body.$gt, undefined);
    assert.equal(req.body.nested.$ne, undefined);
    assert.equal(req.body.nested['a.b'], undefined);
    assert.equal(req.body.nested.ok, 'clean');
    assert.equal(req.query.$where, undefined);
    assert.equal(req.query.role, 'SME');
  });

  it('POST /api/users enforces ADMIN role, Zod validation, and returns 201 without password', async () => {
    const admin = makeUser(ROLES.ADMIN);
    const sme = makeUser(ROLES.SME);

    mock.method(User, 'findById', async (id) => {
      if (id === admin._id.toString()) return admin;
      if (id === sme._id.toString()) return sme;
      return null;
    });

    const forbiddenRes = await request(app)
      .post('/api/users')
      .set('Authorization', `Bearer ${signFor(sme)}`)
      .send({
        name: 'New Des',
        email: 'newdes@test.com',
        password: 'Password123',
        role: 'DES',
      });
    assert.equal(forbiddenRes.status, 403);

    const badRes = await request(app)
      .post('/api/users')
      .set('Authorization', `Bearer ${signFor(admin)}`)
      .send({
        name: '',
        email: 'bad-email',
        password: '123',
        role: 'INVALID',
      });
    assert.equal(badRes.status, 400);
    assert.equal(badRes.body.code, 'VALIDATION_ERROR');

    mock.method(User, 'findOne', async () => null);
    mock.method(User, 'create', async (data) => new User(data));

    const okRes = await request(app)
      .post('/api/users')
      .set('Authorization', `Bearer ${signFor(admin)}`)
      .send({
        name: 'New Designer',
        email: 'newdes@test.com',
        password: 'Password123',
        role: 'DES',
      });
    assert.equal(okRes.status, 201);
    assert.equal(okRes.body.user.email, 'newdes@test.com');
    assert.equal(okRes.body.user.role, 'DES');
    assert.equal(okRes.body.user.password, undefined);
  });

  it('blocks disallowed CORS origins with 403 CORS_FORBIDDEN', async () => {
    const res = await request(app).get('/api/health').set('Origin', 'https://evil.example.com');
    assert.equal(res.status, 403);
    assert.equal(res.body.success, false);
    assert.equal(res.body.code, 'CORS_FORBIDDEN');
  });

  it('central errorHandler formats Mongoose CastError, duplicate key, and expired JWT without stack traces', () => {
    const makeRes = () => {
      const out = { statusCode: 200, body: null };
      return {
        status(code) {
          out.statusCode = code;
          return this;
        },
        json(payload) {
          out.body = payload;
          return out;
        },
        out,
      };
    };

    const castRes = makeRes();
    errorHandler({ name: 'CastError', path: '_id', value: 'bad' }, {}, castRes, () => {});
    assert.equal(castRes.out.statusCode, 400);
    assert.equal(castRes.out.body.code, 'INVALID_ID');
    assert.equal(castRes.out.body.stack, undefined);

    const dupRes = makeRes();
    errorHandler({ code: 11000, keyPattern: { email: 1 } }, {}, dupRes, () => {});
    assert.equal(dupRes.out.statusCode, 409);
    assert.equal(dupRes.out.body.code, 'DUPLICATE_RESOURCE');

    const expRes = makeRes();
    errorHandler({ name: 'TokenExpiredError' }, {}, expRes, () => {});
    assert.equal(expRes.out.statusCode, 401);
    assert.equal(expRes.out.body.code, 'TOKEN_EXPIRED');
  });
});
