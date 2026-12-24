// backend/tests/integration/user.test.js
// Tests for authenticated user profile endpoints.
// Spec requirements:
//   ✓ GET /api/v1/users/me  — with token returns user object
//   ✓ GET /api/v1/users/me  — without token returns 401
//   ✓ PUT /api/v1/users/me  — updates user, returns 200
//   ✓ PUT /api/v1/users/me/password — correct current password updates it
//   ✓ PUT /api/v1/users/me/password — wrong current password returns 400

const request  = require('supertest');
const app      = require('../../src/app');
const { User } = require('../../src/models');
const { generateAccessToken } = require('../../src/utils/token');
const bcrypt   = require('bcrypt');
const { v4: uuidv4 } = require('uuid');

let userToken, testUser;

beforeAll(async () => {
  testUser = await User.create({
    uuid:           uuidv4(),
    first_name:     'Jane',
    last_name:      'Doe',
    email:          `usertest_${Date.now()}@raise-test.com`,
    password_hash:  await bcrypt.hash('OldPass@123', 4),
    role:           'attendee',
    status:         'active',
    email_verified: true,
  });
  userToken = generateAccessToken({
    id: testUser.id, uuid: testUser.uuid,
    email: testUser.email, role: testUser.role, type: 'user',
  });
});

afterAll(async () => {
  await testUser?.destroy({ force: true }).catch(() => {});
});

// ── GET /users/me ─────────────────────────────────────────────────────────────
describe('GET /api/v1/users/me', () => {
  it('returns 401 without token', async () => {
    const res = await request(app).get('/api/v1/users/me');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('returns 401 with a garbage token', async () => {
    const res = await request(app)
      .get('/api/v1/users/me')
      .set('Authorization', 'Bearer not.a.real.token');
    expect(res.status).toBe(401);
  });

  it('returns user object with valid token', async () => {
    const res = await request(app)
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('email', testUser.email);
    expect(res.body.data).toHaveProperty('first_name', 'Jane');
    // password_hash must NOT be exposed
    expect(res.body.data).not.toHaveProperty('password_hash');
  });

  it('response envelope is correct', async () => {
    const res = await request(app)
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.body).toHaveProperty('success', true);
    expect(res.body).toHaveProperty('data');
    expect(res.body).toHaveProperty('message');
  });
});

// ── PUT /users/me ─────────────────────────────────────────────────────────────
describe('PUT /api/v1/users/me', () => {
  it('returns 401 without token', async () => {
    const res = await request(app).put('/api/v1/users/me').send({ first_name: 'Updated' });
    expect(res.status).toBe(401);
  });

  it('updates first and last name', async () => {
    const res = await request(app)
      .put('/api/v1/users/me')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ first_name: 'UpdatedFirst', last_name: 'UpdatedLast' });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('updates bio and language', async () => {
    const res = await request(app)
      .put('/api/v1/users/me')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ bio: 'Startup founder & investor.', language: 'ar' });
    expect(res.status).toBe(200);
  });

  it('GET /me confirms the update persisted', async () => {
    await request(app)
      .put('/api/v1/users/me')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ first_name: 'FinalFirst' });

    const res = await request(app)
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.body.data.first_name).toBe('FinalFirst');
  });
});

// ── PUT /users/me/password ────────────────────────────────────────────────────
describe('PUT /api/v1/users/me/password', () => {
  it('returns 401 without token', async () => {
    const res = await request(app)
      .put('/api/v1/users/me/password')
      .send({ current_password: 'OldPass@123', new_password: 'NewPass@456' });
    expect(res.status).toBe(401);
  });

  it('returns 400 with wrong current password', async () => {
    const res = await request(app)
      .put('/api/v1/users/me/password')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ current_password: 'WrongPass@999', new_password: 'NewPass@456' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('changes password with correct current password', async () => {
    const res = await request(app)
      .put('/api/v1/users/me/password')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ current_password: 'OldPass@123', new_password: 'NewPass@456!' });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('new password is actually hashed in DB', async () => {
    const fresh = await User.findByPk(testUser.id);
    const valid = await bcrypt.compare('NewPass@456!', fresh.password_hash);
    expect(valid).toBe(true);
  });
});

// ── GET /users/me/sessions ────────────────────────────────────────────────────
describe('GET /api/v1/users/me/sessions', () => {
  it('returns sessions array', async () => {
    const res = await request(app)
      .get('/api/v1/users/me/sessions')
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });
});

// ── GET /users/me/notifications ───────────────────────────────────────────────
describe('GET /api/v1/users/me/notifications', () => {
  it('returns notifications array', async () => {
    const res = await request(app)
      .get('/api/v1/users/me/notifications')
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });
});
