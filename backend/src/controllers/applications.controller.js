// backend/src/controllers/applications.controller.js
const crypto = require('crypto');
const Joi = require('joi');
const { Op } = require('sequelize');
const { Application } = require('../models');
const { emailQueue } = require('../jobs/queue');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const logger = require('../utils/logger');
const { getPagination } = require('../utils/paginate');

const text = (max) => Joi.string().trim().max(max).allow('');
const need = (max) => Joi.string().trim().min(1).max(max).required();
const link = Joi.string().trim().uri({ scheme: ['http', 'https'] }).max(500).allow('');
const picks = Joi.array().items(Joi.string().trim().max(60)).max(12);

const person = {
  full_name: need(200), phone: text(40), country: need(100), organisation: text(300),
};
const company = { ...person, organisation: need(300) };

// type -> [person fields, answers schema]
const TYPES = {
  company:    [company, { website: link, sector: need(120), size: text(60), offer: picks.min(1).required(), need: picks.min(1).required(), goal: need(1500) }],
  startup:    [company, { website: link, sector: need(120), stage: need(60), offer: picks, need: picks.min(1).required(), pitch: need(1500), deck: link }],
  investor:   [company, { website: link, investor_type: need(60), cheque: text(60), stages: picks, sectors: need(400), goal: text(1500) }],
  delegation: [company, { body_type: need(80), role: need(150), delegation_size: text(60), sectors: need(400), goal: text(1500) }],
  university: [company, { website: link, body_type: need(80), role: need(150), interests: picks.min(1).required(), goal: need(1500) }],
  diaspora:   [person,  { city: text(120), field: need(200), interests: picks.min(1).required(), goal: need(1500) }],
  partner:    [company, { website: link, role: text(150), interests: picks.min(1).required(), goal: need(1500) }],
  speaker:    [person,  { role: need(150), profile: link, topic: need(300), language: text(60), goal: need(1500) }],
  media:      [company, { website: link, role: need(150), formats: picks.min(1).required(), goal: text(1500) }],
  volunteer:  [person,  { city: need(120), languages: need(200), interests: picks.min(1).required(), availability: text(300), goal: text(1500) }],
  ticket:     [person,  { pass: Joi.string().valid('student', 'visitor', 'business').required(), residency: Joi.string().valid('egypt', 'international').required(), quantity: Joi.number().integer().min(1).max(20).default(1) }],
  contact:    [{ full_name: need(200), phone: text(40), country: text(100), organisation: text(300) }, { subject: need(200), message: need(3000) }],
  notify:     [{ full_name: text(200) }, { topic: text(60) }],
};
const STATUSES = ['new', 'reviewing', 'accepted', 'waitlist', 'declined'];

const validateBody = (body) => {
  const def = TYPES[body?.type];
  if (!def) throw ApiError.badRequest('Validation failed', [{ field: 'type', message: 'Unknown application type' }]);
  const schema = Joi.object({
    type: Joi.string().required(),
    email: Joi.string().trim().lowercase().email({ tlds: false }).max(255).required(),
    language: Joi.string().valid('en', 'ar').default('en'),
    consent: Joi.boolean().valid(true).required(),
    answers: Joi.object(def[1]).default({}),
    ...def[0],
  });
  const { error, value } = schema.validate(body, { abortEarly: false, stripUnknown: true });
  if (error) {
    throw ApiError.badRequest('Validation failed', error.details.map((d) => ({ field: d.path.join('.'), message: d.message })));
  }
  return value;
};

// No 0/O/1/I so the code can be read out over the phone
const newRef = () => {
  const a = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  return Array.from(crypto.randomBytes(8), (b) => a[b % a.length]).join('');
};

// POST /applications
const create = async (req, res, next) => {
  try {
    // Honeypot: people never see this field. Answer normally, store nothing.
    if (req.body?.company_fax) return ApiResponse.created(res, { ref_code: newRef() });
    const { consent, ...v } = validateBody(req.body);

    // Double click / resubmit: hand back the same reference instead of a duplicate row.
    if (v.type !== 'contact') {
      const where = { email: v.email, type: v.type, ...(v.full_name && { full_name: v.full_name }) };
      if (v.type !== 'notify') where.created_at = { [Op.gte]: new Date(Date.now() - 10 * 60 * 1000) };
      const same = await Application.findOne({ where });
      if (same) return ApiResponse.success(res, { ref_code: same.ref_code });
    }

    const row = await Application.create({ ...v, ref_code: newRef(), consent_at: new Date() });

    // The application is already saved; a mail problem must never fail the request.
    const tpl = v.type === 'notify' ? null : 'applicationReceived';
    if (tpl) {
      emailQueue.add({ type: tpl, to: row.email, data: { name: row.full_name, ref: row.ref_code, lang: row.language } },
        { attempts: 3, backoff: { type: 'exponential', delay: 2000 } })
        .catch((e) => logger.error(`Application mail not queued: ${e.message}`));
    }
    return ApiResponse.created(res, { ref_code: row.ref_code });
  } catch (err) { next(err); }
};

// POST /applications/status — needs both the code and the email
const status = async (req, res, next) => {
  try {
    const ref_code = String(req.body?.ref_code || '').trim().toUpperCase();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const row = ref_code && email ? await Application.findOne({ where: { ref_code, email } }) : null;
    if (!row) throw ApiError.notFound('No application matches this code and email');
    return ApiResponse.success(res, { type: row.type, status: row.status, submitted_at: row.createdAt || row.created_at });
  } catch (err) { next(err); }
};

const filters = (q) => {
  const where = {};
  if (q.type && TYPES[q.type]) where.type = q.type;
  if (q.status && STATUSES.includes(q.status)) where.status = q.status;
  if (q.search) {
    const like = { [Op.like]: `%${q.search}%` };
    where[Op.or] = [{ full_name: like }, { email: like }, { organisation: like }, { ref_code: like }];
  }
  return where;
};

// Admin
const list = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const { count, rows } = await Application.findAndCountAll({ where: filters(req.query), order: [['created_at', 'DESC']], limit, offset });
    return ApiResponse.paginated(res, rows, count, page, limit);
  } catch (err) { next(err); }
};

const update = async (req, res, next) => {
  try {
    const row = await Application.findByPk(req.params.id);
    if (!row) throw ApiError.notFound('Application not found');
    const { value, error } = Joi.object({
      status: Joi.string().valid(...STATUSES), admin_notes: Joi.string().max(5000).allow('', null),
    }).min(1).validate(req.body, { stripUnknown: true });
    if (error) throw ApiError.badRequest(error.message);
    await row.update(value);
    return ApiResponse.success(res, row, 'Application updated');
  } catch (err) { next(err); }
};

// Leading = + - @ would run as a formula in Excel, so neutralise it.
const cell = (v) => {
  let s = v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};
const exportCsv = async (req, res, next) => {
  try {
    const rows = await Application.findAll({ where: filters(req.query), order: [['created_at', 'DESC']], raw: true });
    const base = ['ref_code', 'type', 'status', 'full_name', 'email', 'phone', 'organisation', 'country', 'language', 'admin_notes', 'created_at'];
    const parsed = rows.map((r) => ({ ...r, created_at: r.createdAt || r.created_at, answers: typeof r.answers === 'string' ? JSON.parse(r.answers) : r.answers || {} }));
    const extra = [...new Set(parsed.flatMap((r) => Object.keys(r.answers)))];
    const lines = [[...base, ...extra].map(cell).join(',')];
    for (const r of parsed) {
      lines.push([...base.map((k) => cell(r[k] instanceof Date ? r[k].toISOString() : r[k])),
        ...extra.map((k) => cell(Array.isArray(r.answers[k]) ? r.answers[k].join('; ') : r.answers[k]))].join(','));
    }
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="applications.csv"');
    return res.send('\ufeff' + lines.join('\r\n')); // BOM so Excel reads Arabic
  } catch (err) { next(err); }
};

module.exports = { create, status, list, update, exportCsv, validateBody, cell };
