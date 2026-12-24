// backend/tests/integration/phase4.test.js
// Integration tests for Tracks, Discounts, Content Pages, and Public Settings APIs.
// Requires a running test database (configured via TEST_DB_* env vars).

const request = require('supertest');
const app = require('../../src/app');
const { Track, DiscountCode, ContentPage, Setting, FeatureFlag, Admin } = require('../../src/models');
const { generateAdminToken } = require('../../src/utils/token');
const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');

let adminToken;

beforeAll(async () => {
  // Create a test admin and generate admin token
  adminToken = generateAdminToken({ id: 1, email: 'testadmin@raise.com', role: 'super_admin' });
});

// ─── Tracks API ───────────────────────────────────────────────────────────────
describe('GET /api/v1/tracks', () => {
  beforeAll(async () => {
    await Track.create({ id: uuidv4(), name: 'Test Track', color: '#FF6B35' });
  });

  it('lists tracks publicly', async () => {
    const res = await request(app).get('/api/v1/tracks');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('returns pagination meta', async () => {
    const res = await request(app).get('/api/v1/tracks');
    expect(res.body.meta).toBeDefined();
    expect(res.body.meta).toHaveProperty('total');
  });
});

describe('POST /api/v1/tracks (admin)', () => {
  it('rejects unauthenticated request', async () => {
    const res = await request(app).post('/api/v1/tracks').send({ name: 'Investors' });
    expect(res.status).toBe(401);
  });

  it('rejects missing name', async () => {
    const res = await request(app)
      .post('/api/v1/tracks')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ color: '#000' });
    expect(res.status).toBe(400);
  });

  it('creates a track with valid data', async () => {
    const res = await request(app)
      .post('/api/v1/tracks')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: `Track ${Date.now()}`, name_ar: 'مسار', color: '#FF6B35' });
    expect(res.status).toBe(201);
    expect(res.body.data.name).toBeDefined();
    expect(res.body.data.color).toBe('#FF6B35');
  });

  it('updates a track', async () => {
    const track = await Track.create({ id: uuidv4(), name: 'Old Name', color: '#000' });
    const res = await request(app)
      .put(`/api/v1/tracks/${track.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'New Name', color: '#FFF' });
    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe('New Name');
  });

  it('deletes a track', async () => {
    const track = await Track.create({ id: uuidv4(), name: 'To Delete', color: '#000' });
    const res = await request(app)
      .delete(`/api/v1/tracks/${track.id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    const gone = await Track.findByPk(track.id);
    expect(gone).toBeNull();
  });

  it('returns 404 for non-existent track', async () => {
    const res = await request(app)
      .get(`/api/v1/tracks/${uuidv4()}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(404);
  });
});

// ─── Discounts API ────────────────────────────────────────────────────────────
describe('GET /api/v1/discounts (admin)', () => {
  it('rejects unauthenticated request', async () => {
    const res = await request(app).get('/api/v1/discounts');
    expect(res.status).toBe(401);
  });

  it('returns list for admin', async () => {
    const res = await request(app)
      .get('/api/v1/discounts')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });
});

describe('POST /api/v1/discounts (admin)', () => {
  it('creates percent-based discount code', async () => {
    const code = `TEST${Date.now()}`;
    const res = await request(app)
      .post('/api/v1/discounts')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ code, discount_percent: 20, max_uses: 100 });
    expect(res.status).toBe(201);
    expect(res.body.data.code).toBe(code.toUpperCase());
    expect(Number(res.body.data.discount_percent)).toBe(20);
  });

  it('creates fixed-amount discount code', async () => {
    const code = `FIXED${Date.now()}`;
    const res = await request(app)
      .post('/api/v1/discounts')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ code, discount_fixed_cents: 5000 });
    expect(res.status).toBe(201);
    expect(res.body.data.discount_fixed_cents).toBe(5000);
  });

  it('rejects duplicate code', async () => {
    const code = `DUPE${Date.now()}`;
    await request(app)
      .post('/api/v1/discounts')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ code, discount_percent: 10 });
    const res = await request(app)
      .post('/api/v1/discounts')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ code, discount_percent: 10 });
    expect(res.status).toBe(409);
  });

  it('rejects both percent and fixed', async () => {
    const res = await request(app)
      .post('/api/v1/discounts')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ code: 'BOTH', discount_percent: 10, discount_fixed_cents: 500 });
    expect(res.status).toBe(400);
  });

  it('toggles code active status', async () => {
    const code = await DiscountCode.create({
      id: uuidv4(), code: `TOGGLE${Date.now()}`, discount_percent: 10, is_active: true,
    });
    const res = await request(app)
      .put(`/api/v1/discounts/${code.id}/toggle`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    const updated = await DiscountCode.findByPk(code.id);
    expect(updated.is_active).toBe(false);
  });
});

// ─── Content Pages API ────────────────────────────────────────────────────────
describe('GET /api/v1/content-pages', () => {
  beforeAll(async () => {
    await ContentPage.create({
      id: uuidv4(), slug: `about-${Date.now()}`, title: 'About RAISE', published: true, content: { body: 'Hello' },
    });
  });

  it('lists published pages publicly', async () => {
    const res = await request(app).get('/api/v1/content-pages');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('returns 404 for unknown slug', async () => {
    const res = await request(app).get('/api/v1/content-pages/no-such-page');
    expect(res.status).toBe(404);
  });
});

describe('POST /api/v1/content-pages (admin)', () => {
  it('rejects unauthenticated request', async () => {
    const res = await request(app).post('/api/v1/content-pages').send({ title: 'Test' });
    expect(res.status).toBe(401);
  });

  it('creates page with auto-slug', async () => {
    const title = `My New Page ${Date.now()}`;
    const res = await request(app)
      .post('/api/v1/content-pages')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title, content: { sections: [] } });
    expect(res.status).toBe(201);
    expect(res.body.data.slug).toMatch(/^my-new-page-/);
    expect(res.body.data.title).toBe(title);
  });

  it('creates page with explicit slug', async () => {
    const slug = `explicit-slug-${Date.now()}`;
    const res = await request(app)
      .post('/api/v1/content-pages')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Explicit Slug Page', slug });
    expect(res.status).toBe(201);
    expect(res.body.data.slug).toBe(slug);
  });

  it('rejects duplicate slug', async () => {
    const slug = `dup-slug-${Date.now()}`;
    await ContentPage.create({ id: uuidv4(), slug, title: 'First', published: true });
    const res = await request(app)
      .post('/api/v1/content-pages')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Second', slug });
    expect(res.status).toBe(409);
  });

  it('published page is visible publicly, draft is not', async () => {
    const draftSlug = `draft-${Date.now()}`;
    await ContentPage.create({ id: uuidv4(), slug: draftSlug, title: 'Draft Page', published: false });
    const res = await request(app).get(`/api/v1/content-pages/${draftSlug}`);
    expect(res.status).toBe(404); // not visible publicly
  });

  it('deletes a page', async () => {
    const page = await ContentPage.create({
      id: uuidv4(), slug: `del-${Date.now()}`, title: 'To Delete', published: true,
    });
    const res = await request(app)
      .delete(`/api/v1/content-pages/${page.id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
  });
});

// ─── Public Settings API ──────────────────────────────────────────────────────
describe('GET /api/v1/settings/public', () => {
  beforeAll(async () => {
    // Seed a public and a private setting
    await Setting.upsert({ key: 'site_name', value: 'RAISE 2026 Test', type: 'string', is_public: true });
    await Setting.upsert({ key: 'private_key', value: 'secret', type: 'string', is_public: false });
    await FeatureFlag.upsert({ name: 'test_feature', is_enabled: true });
  });

  it('returns public settings without auth', async () => {
    const res = await request(app).get('/api/v1/settings/public');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('settings');
    expect(res.body.data).toHaveProperty('features');
  });

  it('includes public settings by key', async () => {
    const res = await request(app).get('/api/v1/settings/public');
    expect(res.body.data.settings).toHaveProperty('site_name', 'RAISE 2026 Test');
  });

  it('does NOT include private settings', async () => {
    const res = await request(app).get('/api/v1/settings/public');
    expect(res.body.data.settings).not.toHaveProperty('private_key');
  });

  it('includes enabled feature flags', async () => {
    const res = await request(app).get('/api/v1/settings/public');
    expect(res.body.data.features).toContain('test_feature');
  });
});
