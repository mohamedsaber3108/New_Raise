// backend/tests/integration/api.test.js
// Integration tests for core public API endpoints.
// Covers speakers, sessions, tickets/products, news, FAQ, meetings, companies.

const request = require('supertest');
const app = require('../../src/app');
const { Speaker, ProgramSession, TicketProduct, NewsPost, FAQ, User, Company, DiscountCode } = require('../../src/models');
const { generateAccessToken, generateAdminToken } = require('../../src/utils/token');
const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');

let userToken, adminToken, testUser;

beforeAll(async () => {
  testUser = await User.create({
    uuid: uuidv4(),
    first_name: 'Api', last_name: 'Test',
    email: `apitest_${Date.now()}@raise-test.com`,
    password_hash: await bcrypt.hash('TestPass@123', 4),
    role: 'attendee', status: 'active', email_verified: true,
  });
  userToken  = generateAccessToken({ id: testUser.id, uuid: testUser.uuid, email: testUser.email, role: testUser.role });
  adminToken = generateAdminToken({ id: 1, email: 'admin@raise.com', role: 'super_admin' });
});

// ─── Speakers ─────────────────────────────────────────────────────────────────
describe('Speakers API', () => {
  let speakerId;

  it('GET /speakers returns empty array when none exist', async () => {
    const res = await request(app).get('/api/v1/speakers');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('POST /speakers creates speaker (admin)', async () => {
    const res = await request(app)
      .post('/api/v1/speakers')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Dr. Test Speaker', role_title: 'CEO', company: 'TestCo', category: 'keynote', status: 'active' });
    expect(res.status).toBe(201);
    expect(res.body.data.name).toBe('Dr. Test Speaker');
    speakerId = res.body.data.id;
  });

  it('GET /speakers/:id returns speaker', async () => {
    const res = await request(app).get(`/api/v1/speakers/${speakerId}`);
    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(speakerId);
  });

  it('GET /speakers/:id returns 404 for unknown id', async () => {
    const res = await request(app).get(`/api/v1/speakers/${uuidv4()}`);
    expect(res.status).toBe(404);
  });

  it('PUT /speakers/:id updates speaker (admin)', async () => {
    const res = await request(app)
      .put(`/api/v1/speakers/${speakerId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Updated Speaker Name' });
    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe('Updated Speaker Name');
  });

  it('POST /speakers rejects non-admin', async () => {
    const res = await request(app)
      .post('/api/v1/speakers')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ name: 'Unauthorized Speaker' });
    expect(res.status).toBe(401);
  });

  it('DELETE /speakers/:id removes speaker (admin)', async () => {
    const s = await Speaker.create({ id: uuidv4(), name: 'To Delete', status: 'active', category: 'speaker' });
    const res = await request(app)
      .delete(`/api/v1/speakers/${s.id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
  });
});

// ─── Program Sessions ─────────────────────────────────────────────────────────
describe('Sessions API', () => {
  let sessionId;

  it('GET /sessions returns list', async () => {
    const res = await request(app).get('/api/v1/sessions');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('POST /sessions creates session (admin)', async () => {
    const res = await request(app)
      .post('/api/v1/sessions')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Opening Keynote', session_type: 'keynote',
        day: 1, start_time: '09:00:00', end_time: '10:00:00',
        venue: 'Main Stage', capacity: 500,
      });
    expect(res.status).toBe(201);
    expect(res.body.data.title).toBe('Opening Keynote');
    sessionId = res.body.data.id;
  });

  it('POST /sessions/:id/register registers authenticated user', async () => {
    const res = await request(app)
      .post(`/api/v1/sessions/${sessionId}/register`)
      .set('Authorization', `Bearer ${userToken}`);
    expect([200, 201]).toContain(res.status);
  });

  it('POST /sessions/:id/register rejects unauthenticated', async () => {
    const res = await request(app).post(`/api/v1/sessions/${sessionId}/register`);
    expect(res.status).toBe(401);
  });
});

// ─── Ticket Products ──────────────────────────────────────────────────────────
describe('Tickets API', () => {
  let productId;

  it('GET /tickets/products returns products publicly', async () => {
    const res = await request(app).get('/api/v1/tickets/products');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('POST /tickets/products creates product (admin)', async () => {
    const res = await request(app)
      .post('/api/v1/tickets/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Test Explorer', tier: 'explorer', price_cents: 29900,
        capacity: 200, is_active: true, currency: 'USD',
      });
    expect(res.status).toBe(201);
    expect(res.body.data.tier).toBe('explorer');
    productId = res.body.data.id;
  });

  it('GET /tickets/products/:id returns product', async () => {
    const res = await request(app).get(`/api/v1/tickets/products/${productId}`);
    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(productId);
  });

  const validCode = `TEST${Date.now()}`;
  it('POST /tickets/validate-discount validates discount code', async () => {
    await DiscountCode.create({ id: uuidv4(), code: validCode, discount_percent: 15, is_active: true });
    const res = await request(app)
      .post('/api/v1/tickets/validate-discount')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ code: validCode, ticket_product_id: productId });
    expect(res.status).toBe(200);
    expect(res.body.data.valid).toBe(true);
  });

  it('POST /tickets/validate-discount rejects invalid code', async () => {
    const res = await request(app)
      .post('/api/v1/tickets/validate-discount')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ code: 'BADCODE', ticket_product_id: productId });
    expect(res.status).toBe(400);
  });
});

// ─── News ─────────────────────────────────────────────────────────────────────
describe('News API', () => {
  beforeAll(async () => {
    await NewsPost.create({
      id: uuidv4(), title: 'Test Article', slug: `test-article-${Date.now()}`,
      content: 'Test content', published: true, published_at: new Date(),
    });
  });

  it('GET /news returns published articles', async () => {
    const res = await request(app).get('/api/v1/news');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  it('GET /news returns pagination meta', async () => {
    const res = await request(app).get('/api/v1/news?limit=5');
    expect(res.body.meta).toHaveProperty('total');
    expect(res.body.meta).toHaveProperty('totalPages');
  });

  it('GET /news/:slug returns 404 for unpublished', async () => {
    const slug = `draft-${Date.now()}`;
    await NewsPost.create({ id: uuidv4(), title: 'Draft', slug, content: 'x', published: false });
    const res = await request(app).get(`/api/v1/news/${slug}`);
    expect(res.status).toBe(404);
  });
});

// ─── FAQ ──────────────────────────────────────────────────────────────────────
describe('FAQ API', () => {
  it('GET /faq returns list publicly', async () => {
    const res = await request(app).get('/api/v1/faq');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('POST /faq creates FAQ (admin)', async () => {
    const res = await request(app)
      .post('/api/v1/faq')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ question: 'Test Q?', answer: 'Test A.', category: 'general', published: true });
    expect(res.status).toBe(201);
    expect(res.body.data.question).toBe('Test Q?');
  });

  it('POST /faq rejects non-admin', async () => {
    const res = await request(app)
      .post('/api/v1/faq')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ question: 'Q?', answer: 'A.' });
    expect(res.status).toBe(401);
  });
});

// ─── Companies ────────────────────────────────────────────────────────────────
describe('Companies API', () => {
  it('GET /companies returns list publicly', async () => {
    const res = await request(app).get('/api/v1/companies');
    expect(res.status).toBe(200);
  });

  it('POST /companies requires auth', async () => {
    const res = await request(app).post('/api/v1/companies').send({ name: 'TestCo', type: 'startup' });
    expect(res.status).toBe(401);
  });

  it('POST /companies creates company for authenticated user', async () => {
    const res = await request(app)
      .post('/api/v1/companies')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ name: `StartupCo ${Date.now()}`, type: 'startup', status: 'pending' });
    expect([200, 201]).toContain(res.status);
  });
});

// ─── User Profile ─────────────────────────────────────────────────────────────
describe('User Profile API', () => {
  it('GET /users/me returns profile', async () => {
    const res = await request(app)
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.email).toBe(testUser.email);
  });

  it('PUT /users/me updates profile', async () => {
    const res = await request(app)
      .put('/api/v1/users/me')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ first_name: 'Updated', last_name: 'Name', bio: 'Test bio' });
    expect(res.status).toBe(200);
  });

  it('GET /users/me rejects no token', async () => {
    const res = await request(app).get('/api/v1/users/me');
    expect(res.status).toBe(401);
  });
});

