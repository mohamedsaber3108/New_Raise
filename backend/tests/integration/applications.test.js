const request = require('supertest');
const app = require('../../src/app');
const { Application, FeatureFlag, TicketProduct } = require('../../src/models');
const { generateAdminToken } = require('../../src/utils/token');
const { cell } = require('../../src/controllers/applications.controller');

const base = {
  type: 'startup', email: `s_${Date.now()}@t.eg`, full_name: 'سارة', country: 'Egypt', organisation: 'Co', consent: true,
  answers: { sector: 'Food', stage: 'Seed', need: ['Investment'], pitch: 'We sell.' },
};
const post = (b, p = '') => request(app).post(`/api/v1/applications${p}`).send(b);

describe('Applications', () => {
  let ref;
  it('stores a valid application and returns a code', async () => {
    const res = await post(base);
    expect(res.status).toBe(201);
    ref = res.body.data.ref_code;
    expect(ref).toMatch(/^[2-9A-HJ-NP-Z]{8}$/);
  });
  it('returns the same code on a double submit', async () => {
    const res = await post(base);
    expect(res.body.data.ref_code).toBe(ref);
    expect(await Application.count({ where: { email: base.email } })).toBe(1);
  });
  it('rejects missing consent, unknown type and unsafe links', async () => {
    expect((await post({ ...base, consent: false })).status).toBe(400);
    expect((await post({ ...base, type: 'admin' })).status).toBe(400);
    expect((await post({ ...base, answers: { ...base.answers, website: 'javascript:alert(1)' } })).status).toBe(400);
  });
  it('drops honeypot submissions silently', async () => {
    const before = await Application.count();
    expect((await post({ ...base, company_fax: 'x' })).status).toBe(201);
    expect(await Application.count()).toBe(before);
  });
  it('shows status only with the matching email', async () => {
    expect((await post({ ref_code: ref, email: base.email }, '/status')).body.data.status).toBe('new');
    expect((await post({ ref_code: ref, email: 'other@t.eg' }, '/status')).status).toBe(404);
  });
  it('keeps the list and export behind admin login', async () => {
    expect((await request(app).get('/api/v1/applications')).status).toBe(401);
    expect((await request(app).get('/api/v1/applications/export')).status).toBe(401);
    const token = generateAdminToken({ id: 1 });
    const res = await request(app).get('/api/v1/applications/export').set('Authorization', `Bearer ${token}`);
    expect(res.text).toContain(ref);
  });
  it('neutralises spreadsheet formulas', () => expect(cell('=1+1')).toBe('"\'=1+1"'));
});

it('ticket sales start closed', async () => {
  expect((await FeatureFlag.findOne({ where: { name: 'ticket_sales' } })).is_enabled).toBe(false);
  expect(await TicketProduct.count({ where: { is_active: true, tier: 'visitor' } })).toBe(1);
});
