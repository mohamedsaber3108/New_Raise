// backend/tests/unit/utils.test.js
const { generateAccessToken, generateRefreshToken, verifyAccessToken, generateRandomToken, hashToken } = require('../../src/utils/token');
const ApiError = require('../../src/utils/ApiError');
const ApiResponse = require('../../src/utils/ApiResponse');
const { getPagination, getSorting } = require('../../src/utils/paginate');

describe('Token Utils', () => {
  const payload = { id: 1, uuid: 'test-uuid', email: 'test@raise.com', role: 'attendee' };

  test('generates and verifies access token', () => {
    const token = generateAccessToken(payload);
    expect(token).toBeDefined();
    const decoded = verifyAccessToken(token);
    expect(decoded.id).toBe(payload.id);
    expect(decoded.email).toBe(payload.email);
  });

  test('generates random tokens', () => {
    const t1 = generateRandomToken();
    const t2 = generateRandomToken();
    expect(t1).toHaveLength(64);
    expect(t1).not.toBe(t2);
  });

  test('hashes token consistently', () => {
    const token = 'test-token-value';
    expect(hashToken(token)).toBe(hashToken(token));
    expect(hashToken(token)).not.toBe(token);
  });

  test('rejects expired token', () => {
    const expired = require('jsonwebtoken').sign(payload, process.env.JWT_ACCESS_SECRET, { expiresIn: -1 });
    expect(() => verifyAccessToken(expired)).toThrow();
  });
});

describe('ApiError', () => {
  test('creates error with correct status', () => {
    const err = new ApiError(400, 'Bad request');
    expect(err.statusCode).toBe(400);
    expect(err.message).toBe('Bad request');
    expect(err.success).toBe(false);
  });

  test('static factory methods', () => {
    expect(ApiError.unauthorized().statusCode).toBe(401);
    expect(ApiError.forbidden().statusCode).toBe(403);
    expect(ApiError.notFound().statusCode).toBe(404);
    expect(ApiError.conflict('dup').statusCode).toBe(409);
    expect(ApiError.internal().statusCode).toBe(500);
  });
});

describe('Paginate Utils', () => {
  test('getPagination defaults', () => {
    const { page, limit, offset } = getPagination({});
    expect(page).toBe(1);
    expect(limit).toBe(20);
    expect(offset).toBe(0);
  });

  test('getPagination custom values', () => {
    const { page, limit, offset } = getPagination({ page: '3', limit: '10' });
    expect(page).toBe(3);
    expect(limit).toBe(10);
    expect(offset).toBe(20);
  });

  test('getSorting with valid field', () => {
    const order = getSorting({ sortBy: 'created_at', order: 'asc' }, ['created_at', 'name']);
    expect(order[0]).toEqual(['created_at', 'ASC']);
  });

  test('getSorting falls back to default for invalid field', () => {
    const order = getSorting({ sortBy: 'hacked; DROP TABLE--' }, ['created_at', 'name'], 'created_at');
    expect(order[0][0]).toBe('created_at');
  });
});
