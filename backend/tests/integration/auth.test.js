// backend/tests/integration/auth.test.js
const request = require('supertest');
const app = require('../../src/app');
const { User, EmailVerification } = require('../../src/models');
const { hashToken, generateRandomToken } = require('../../src/utils/token');

describe('Auth API', () => {
  const testUser = {
    first_name: 'Test',
    last_name: 'User',
    email: `test_${Date.now()}@raise-test.com`,
    password: 'TestPass@123',
  };

  describe('POST /api/v1/auth/register', () => {
    it('should register a new user', async () => {
      const res = await request(app).post('/api/v1/auth/register').send(testUser);
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.email).toBe(testUser.email);
    });

    it('should reject duplicate email', async () => {
      await request(app).post('/api/v1/auth/register').send(testUser);
      const res = await request(app).post('/api/v1/auth/register').send(testUser);
      expect(res.status).toBe(409);
    });

    it('should reject missing fields', async () => {
      const res = await request(app).post('/api/v1/auth/register').send({ email: 'x@x.com' });
      expect(res.status).toBe(400);
      expect(res.body.errors.length).toBeGreaterThan(0);
    });

    it('should reject weak password', async () => {
      const res = await request(app).post('/api/v1/auth/register').send({ ...testUser, email: 'x2@x.com', password: '123' });
      expect(res.status).toBe(400);
    });
  });

  describe('POST /api/v1/auth/login', () => {
    beforeAll(async () => {
      await request(app).post('/api/v1/auth/register').send({
        ...testUser, email: `login_${Date.now()}@raise-test.com`,
      });
    });

    it('should login with valid credentials', async () => {
      // Register fresh user for login test
      const email = `logintest_${Date.now()}@raise-test.com`;
      await User.create({
        first_name: 'Login', last_name: 'Test', email,
        password_hash: require('bcrypt').hashSync('TestPass@123', 4),
        role: 'attendee', status: 'active', email_verified: true,
        uuid: require('uuid').v4(),
      });

      const res = await request(app).post('/api/v1/auth/login').send({ email, password: 'TestPass@123' });
      expect(res.status).toBe(200);
      expect(res.body.data.accessToken).toBeDefined();
      expect(res.body.data.user.email).toBe(email);
    });

    it('should reject wrong password', async () => {
      const res = await request(app).post('/api/v1/auth/login').send({ email: testUser.email, password: 'wrongpassword' });
      expect(res.status).toBe(401);
    });

    it('should reject non-existent user', async () => {
      const res = await request(app).post('/api/v1/auth/login').send({ email: 'noone@raise-test.com', password: 'Test@123' });
      expect(res.status).toBe(401);
    });
  });

  describe('POST /api/v1/auth/forgot-password', () => {
    it('should return success regardless of email existence', async () => {
      const res = await request(app).post('/api/v1/auth/forgot-password').send({ email: 'nonexistent@raise-test.com' });
      expect(res.status).toBe(200);
    });
  });

  describe('GET /api/v1/auth/verify-email/:token', () => {
    it('should verify email with valid token', async () => {
      const email = `verify_${Date.now()}@raise-test.com`;
      const user = await User.create({
        first_name: 'Verify', last_name: 'Test', email,
        password_hash: require('bcrypt').hashSync('TestPass@123', 4),
        role: 'attendee', status: 'active', email_verified: false,
        uuid: require('uuid').v4(),
      });

      const rawToken = generateRandomToken();
      await EmailVerification.create({
        user_id: user.id,
        token_hash: hashToken(rawToken),
        expires_at: new Date(Date.now() + 3600000),
      });

      const res = await request(app).get(`/api/v1/auth/verify-email/${rawToken}`);
      expect(res.status).toBe(200);
    });

    it('should reject invalid token', async () => {
      const res = await request(app).get('/api/v1/auth/verify-email/invalidtoken');
      expect(res.status).toBe(400);
    });
  });
});
