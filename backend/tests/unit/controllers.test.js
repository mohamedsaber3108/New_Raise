// backend/tests/unit/controllers.test.js
// Unit tests for Phase 4 controllers using mocked models.
// No DB connection required — all Sequelize calls are mocked.

jest.mock('../../src/models', () => ({
  Track: { findAndCountAll: jest.fn(), findByPk: jest.fn(), findOne: jest.fn(), create: jest.fn() },
  DiscountCode: { findAndCountAll: jest.fn(), findByPk: jest.fn(), findOne: jest.fn(), create: jest.fn() },
  Order: { count: jest.fn(), findOne: jest.fn() },
  ContentPage: { findAndCountAll: jest.fn(), findByPk: jest.fn(), findOne: jest.fn(), create: jest.fn() },
  Setting: { findAll: jest.fn() },
  FeatureFlag: { findAll: jest.fn() },
  ProgramSession: {},
}));

jest.mock('../../src/middleware/cache', () => ({
  cache: () => (req, res, next) => next(),
  clearCache: jest.fn().mockResolvedValue(true),
}));

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};
const mockReq = (opts = {}) => ({ params: {}, query: {}, body: {}, ...opts });
const next = jest.fn();

// ─── Tracks Controller ────────────────────────────────────────────────────────
describe('Tracks Controller', () => {
  const tracksCtrl = require('../../src/controllers/tracks.controller');
  const { Track } = require('../../src/models');

  beforeEach(() => jest.clearAllMocks());

  test('list returns paginated tracks', async () => {
    Track.findAndCountAll.mockResolvedValue({
      rows: [{ id: '1', name: 'Main Stage', color: '#FF6B35' }],
      count: 1,
    });
    const req = mockReq({ query: {} });
    const res = mockRes();
    await tracksCtrl.list(req, res, next);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(Track.findAndCountAll).toHaveBeenCalledTimes(1);
  });

  test('getById returns 404 for missing track', async () => {
    Track.findByPk.mockResolvedValue(null);
    const req = mockReq({ params: { id: 'nonexistent' } });
    const res = mockRes();
    await tracksCtrl.getById(req, res, next);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 404 }));
  });

  test('create requires name', async () => {
    const req = mockReq({ body: {} }); // no name
    const res = mockRes();
    await tracksCtrl.create(req, res, next);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 400 }));
    expect(Track.create).not.toHaveBeenCalled();
  });

  test('create makes Track and clears cache', async () => {
    const { clearCache } = require('../../src/middleware/cache');
    const newTrack = { id: 'uuid-1', name: 'Investors Track', color: '#00F' };
    Track.create.mockResolvedValue(newTrack);
    const req = mockReq({ body: { name: 'Investors Track', color: '#00F' } });
    const res = mockRes();
    await tracksCtrl.create(req, res, next);
    expect(Track.create).toHaveBeenCalledWith(expect.objectContaining({ name: 'Investors Track' }));
    expect(clearCache).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(201);
  });

  test('update returns 404 for missing track', async () => {
    Track.findByPk.mockResolvedValue(null);
    const req = mockReq({ params: { id: 'x' }, body: { name: 'New Name' } });
    const res = mockRes();
    await tracksCtrl.update(req, res, next);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 404 }));
  });

  test('remove deletes track and clears cache', async () => {
    const { clearCache } = require('../../src/middleware/cache');
    const mockTrack = { id: '1', destroy: jest.fn().mockResolvedValue(true) };
    Track.findByPk.mockResolvedValue(mockTrack);
    const req = mockReq({ params: { id: '1' } });
    const res = mockRes();
    await tracksCtrl.remove(req, res, next);
    expect(mockTrack.destroy).toHaveBeenCalled();
    expect(clearCache).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(200);
  });
});

// ─── Discounts Controller ─────────────────────────────────────────────────────
describe('Discounts Controller', () => {
  const discountsCtrl = require('../../src/controllers/discounts.controller');
  const { DiscountCode, Order } = require('../../src/models');

  beforeEach(() => jest.clearAllMocks());

  test('list returns discount codes with stats', async () => {
    const mockCode = {
      id: '1', code: 'RAISE20', discount_percent: 20, used_count: 5, max_uses: 100,
      valid_until: new Date(Date.now() + 86400000), // tomorrow
      toJSON: () => ({ id: '1', code: 'RAISE20', discount_percent: 20, used_count: 5, max_uses: 100 }),
    };
    DiscountCode.findAndCountAll.mockResolvedValue({ rows: [mockCode], count: 1 });
    const req = mockReq({ query: {} });
    const res = mockRes();
    await discountsCtrl.list(req, res, next);
    expect(res.status).toHaveBeenCalledWith(200);
  });

  test('create rejects missing code', async () => {
    const req = mockReq({ body: { discount_percent: 20 } }); // no code
    const res = mockRes();
    await discountsCtrl.create(req, res, next);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 400 }));
  });

  test('create rejects missing discount amount', async () => {
    const req = mockReq({ body: { code: 'TEST' } }); // no discount
    const res = mockRes();
    await discountsCtrl.create(req, res, next);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 400 }));
  });

  test('create rejects both percent and fixed together', async () => {
    const req = mockReq({ body: { code: 'TEST', discount_percent: 10, discount_fixed_cents: 500 } });
    const res = mockRes();
    await discountsCtrl.create(req, res, next);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 400 }));
  });

  test('create rejects duplicate code', async () => {
    DiscountCode.findOne.mockResolvedValue({ id: 'existing' });
    const req = mockReq({ body: { code: 'EXISTING', discount_percent: 10 } });
    const res = mockRes();
    await discountsCtrl.create(req, res, next);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 409 }));
  });

  test('create stores code uppercased', async () => {
    DiscountCode.findOne.mockResolvedValue(null);
    DiscountCode.create.mockResolvedValue({ id: 'new', code: 'SAVE50' });
    const req = mockReq({ body: { code: 'save50', discount_percent: 50 } });
    const res = mockRes();
    await discountsCtrl.create(req, res, next);
    expect(DiscountCode.create).toHaveBeenCalledWith(expect.objectContaining({ code: 'SAVE50' }));
  });

  test('toggle flips is_active', async () => {
    const mockCode = { id: '1', is_active: true, update: jest.fn().mockResolvedValue(true) };
    DiscountCode.findByPk.mockResolvedValue(mockCode);
    const req = mockReq({ params: { id: '1' } });
    const res = mockRes();
    await discountsCtrl.toggle(req, res, next);
    expect(mockCode.update).toHaveBeenCalledWith({ is_active: false });
  });

  test('remove soft-deletes code that has been used', async () => {
    const mockCode = { id: '1', used_count: 3, update: jest.fn().mockResolvedValue(true), destroy: jest.fn() };
    DiscountCode.findByPk.mockResolvedValue(mockCode);
    const req = mockReq({ params: { id: '1' } });
    const res = mockRes();
    await discountsCtrl.remove(req, res, next);
    expect(mockCode.update).toHaveBeenCalledWith({ is_active: false });
    expect(mockCode.destroy).not.toHaveBeenCalled();
  });

  test('remove hard-deletes unused code', async () => {
    const mockCode = { id: '1', used_count: 0, update: jest.fn(), destroy: jest.fn().mockResolvedValue(true) };
    DiscountCode.findByPk.mockResolvedValue(mockCode);
    const req = mockReq({ params: { id: '1' } });
    const res = mockRes();
    await discountsCtrl.remove(req, res, next);
    expect(mockCode.destroy).toHaveBeenCalled();
    expect(mockCode.update).not.toHaveBeenCalled();
  });
});

// ─── Content Pages Controller ─────────────────────────────────────────────────
describe('ContentPages Controller', () => {
  const cpCtrl = require('../../src/controllers/contentPages.controller');
  const { ContentPage } = require('../../src/models');

  beforeEach(() => jest.clearAllMocks());

  test('list only returns published pages', async () => {
    ContentPage.findAndCountAll.mockResolvedValue({ rows: [], count: 0 });
    const req = mockReq({ query: {} });
    const res = mockRes();
    await cpCtrl.list(req, res, next);
    expect(ContentPage.findAndCountAll).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ published: true }) })
    );
  });

  test('getBySlug returns 404 for missing page', async () => {
    ContentPage.findOne.mockResolvedValue(null);
    const req = mockReq({ params: { slug: 'not-found' } });
    const res = mockRes();
    await cpCtrl.getBySlug(req, res, next);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 404 }));
  });

  test('create requires title', async () => {
    const req = mockReq({ body: { content: {} } }); // no title
    const res = mockRes();
    await cpCtrl.create(req, res, next);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 400 }));
  });

  test('create auto-slugifies title', async () => {
    ContentPage.findOne.mockResolvedValue(null); // no slug collision
    ContentPage.create.mockResolvedValue({ id: '1', slug: 'about-us', title: 'About Us' });
    const req = mockReq({ body: { title: 'About Us', content: {} } });
    const res = mockRes();
    await cpCtrl.create(req, res, next);
    expect(ContentPage.create).toHaveBeenCalledWith(
      expect.objectContaining({ slug: 'about-us', title: 'About Us' })
    );
  });

  test('create rejects duplicate slug', async () => {
    ContentPage.findOne.mockResolvedValue({ id: 'existing' }); // slug taken
    const req = mockReq({ body: { title: 'About Us', slug: 'about-us' } });
    const res = mockRes();
    await cpCtrl.create(req, res, next);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 409 }));
  });
});

// ─── Public Settings Controller ───────────────────────────────────────────────
describe('PublicSettings Controller', () => {
  const psCtrl = require('../../src/controllers/publicSettings.controller');
  const { Setting, FeatureFlag } = require('../../src/models');

  beforeEach(() => jest.clearAllMocks());

  test('returns parsed settings and enabled features', async () => {
    Setting.findAll.mockResolvedValue([
      { key: 'site_name', value: 'RAISE 2026', type: 'string', toJSON: () => ({}) },
      { key: 'tickets_open', value: 'true', type: 'boolean', toJSON: () => ({}) },
      { key: 'max_sessions', value: '50', type: 'number', toJSON: () => ({}) },
    ]);
    FeatureFlag.findAll.mockResolvedValue([{ name: 'live_stream' }, { name: 'meeting_requests' }]);

    const req = mockReq();
    const res = mockRes();
    await psCtrl.getPublicSettings(req, res, next);

    expect(res.status).toHaveBeenCalledWith(200);
    const jsonCall = res.json.mock.calls[0][0];
    expect(jsonCall.data.settings.site_name).toBe('RAISE 2026');
    expect(jsonCall.data.settings.tickets_open).toBe(true);
    expect(jsonCall.data.settings.max_sessions).toBe(50);
    expect(jsonCall.data.features).toContain('live_stream');
    expect(jsonCall.data.features).toContain('meeting_requests');
  });

  test('handles JSON parse errors gracefully', async () => {
    Setting.findAll.mockResolvedValue([
      { key: 'bad_json', value: '{not valid json}', type: 'json', toJSON: () => ({}) },
    ]);
    FeatureFlag.findAll.mockResolvedValue([]);
    const req = mockReq();
    const res = mockRes();
    await psCtrl.getPublicSettings(req, res, next);
    // Should not throw — falls back to raw string
    expect(res.status).toHaveBeenCalledWith(200);
    const jsonCall = res.json.mock.calls[0][0];
    expect(jsonCall.data.settings.bad_json).toBe('{not valid json}');
  });

  test('returns empty settings gracefully when none exist', async () => {
    Setting.findAll.mockResolvedValue([]);
    FeatureFlag.findAll.mockResolvedValue([]);
    const req = mockReq();
    const res = mockRes();
    await psCtrl.getPublicSettings(req, res, next);
    const jsonCall = res.json.mock.calls[0][0];
    expect(jsonCall.data.settings).toEqual({});
    expect(jsonCall.data.features).toEqual([]);
  });
});
