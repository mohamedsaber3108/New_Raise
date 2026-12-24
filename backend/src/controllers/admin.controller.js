// backend/src/controllers/admin.controller.js
const bcrypt = require('bcrypt');
const { User, Admin, Order, Speaker, Company, ProgramSession, TicketProduct, ActivityLog,
        Setting, FeatureFlag, Media, EmailTemplate, NewsPost, Notification } = require('../models');
const { generateAdminToken } = require('../utils/token');
const { uploadFile, deleteFile } = require('../services/s3.service');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const { clearCache } = require('../middleware/cache');
const { getPagination, getSorting } = require('../utils/paginate');
const { Op, fn, col, literal } = require('sequelize');
const speakeasy = require('speakeasy');
const QRCode = require('qrcode');

const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS) || 12;

// ===== AUTH =====
const adminLogin = async (req, res, next) => {
  try {
    const { email, password, totp_code } = req.body;
    const admin = await Admin.findOne({ where: { email, is_active: true } });
    if (!admin) throw ApiError.unauthorized('Invalid credentials');
    const valid = await bcrypt.compare(password, admin.password_hash);
    if (!valid) throw ApiError.unauthorized('Invalid credentials');

    if (admin.totp_enabled) {
      if (!totp_code) return ApiResponse.success(res, { requiresTOTP: true }, 'TOTP required');
      const verified = speakeasy.totp.verify({ secret: admin.totp_secret, encoding: 'base32', token: totp_code, window: 2 });
      if (!verified) throw ApiError.unauthorized('Invalid TOTP code');
    }

    const token = generateAdminToken({ id: admin.id, email: admin.email, role: admin.role, type: 'admin' });
    await admin.update({ last_login: new Date() });
    return ApiResponse.success(res, { token, admin: { id: admin.id, email: admin.email, name: admin.name, role: admin.role } }, 'Admin logged in');
  } catch (err) { next(err); }
};

const adminLogout = async (req, res, next) => {
  try {
    return ApiResponse.success(res, null, 'Logged out');
  } catch (err) { next(err); }
};

// ===== DASHBOARD =====
const getDashboardStats = async (req, res, next) => {
  try {
    const [totalUsers, activeToday, totalOrders, totalRevenue, totalSpeakers, totalCompanies, totalSessions] = await Promise.all([
      User.count({ where: { is_deleted: false } }),
      User.count({ where: { last_login: { [Op.gte]: new Date(Date.now() - 24 * 60 * 60 * 1000) } } }),
      Order.count({ where: { status: 'paid' } }),
      Order.sum('total_cents', { where: { status: 'paid' } }),
      Speaker.count({ where: { status: 'active' } }),
      Company.count({ where: { status: { [Op.in]: ['active', 'approved'] } } }),
      ProgramSession.count(),
    ]);

    return ApiResponse.success(res, {
      totalUsers, activeToday,
      totalOrders,
      totalRevenue: (totalRevenue || 0) / 100,
      totalSpeakers, totalCompanies, totalSessions,
    });
  } catch (err) { next(err); }
};

const getDashboardCharts = async (req, res, next) => {
  try {
    // User registrations last 30 days
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const userGrowth = await User.findAll({
      where: { created_at: { [Op.gte]: thirtyDaysAgo }, is_deleted: false },
      attributes: [
        [fn('DATE', col('created_at')), 'date'],
        [fn('COUNT', col('id')), 'count'],
      ],
      group: [fn('DATE', col('created_at'))],
      order: [[fn('DATE', col('created_at')), 'ASC']],
      raw: true,
    });

    const revenueByTicket = await Order.findAll({
      where: { status: 'paid' },
      attributes: ['ticket_product_id', [fn('SUM', col('Order.total_cents')), 'total'], [fn('COUNT', col('Order.id')), 'count']],
      include: [{ model: TicketProduct, as: 'ticketProduct', attributes: ['name'] }],
      group: ['ticket_product_id', 'ticketProduct.id'],
      raw: true,
    });

    const usersByRole = await User.findAll({
      where: { is_deleted: false },
      attributes: ['role', [fn('COUNT', col('id')), 'count']],
      group: ['role'],
      raw: true,
    });

    return ApiResponse.success(res, { userGrowth, revenueByTicket, usersByRole });
  } catch (err) { next(err); }
};

// ===== USER MANAGEMENT =====
const getUsers = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const order = getSorting(req.query, ['created_at', 'last_login', 'email', 'first_name'], 'created_at');
    const where = { is_deleted: false };
    if (req.query.role) where.role = req.query.role;
    if (req.query.status) where.status = req.query.status;
    if (req.query.search) {
      where[Op.or] = [
        { email: { [Op.like]: `%${req.query.search}%` } },
        { first_name: { [Op.like]: `%${req.query.search}%` } },
        { last_name: { [Op.like]: `%${req.query.search}%` } },
      ];
    }

    const { count, rows } = await User.findAndCountAll({
      where, order, limit, offset,
      attributes: { exclude: ['password_hash'] },
    });
    return ApiResponse.paginated(res, rows, count, page, limit);
  } catch (err) { next(err); }
};

const createUser = async (req, res, next) => {
  try {
    const { email, password, first_name, last_name, role } = req.body;
    const existing = await User.findOne({ where: { email } });
    if (existing) throw ApiError.conflict('Email already registered');
    const password_hash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const user = await User.create({ email, password_hash, first_name, last_name, role: role || 'attendee', email_verified: true });
    await ActivityLog.create({ admin_id: req.admin.id, action: 'CREATE_USER', entity_type: 'user', entity_id: user.id.toString(), ip_address: req.ip });
    return ApiResponse.created(res, { ...user.toJSON(), password_hash: undefined });
  } catch (err) { next(err); }
};

const getUserById = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id, { attributes: { exclude: ['password_hash'] } });
    if (!user || user.is_deleted) throw ApiError.notFound('User not found');
    return ApiResponse.success(res, user);
  } catch (err) { next(err); }
};

const updateUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user || user.is_deleted) throw ApiError.notFound('User not found');
    const oldValues = user.toJSON();
    await user.update(req.body);
    await ActivityLog.create({ admin_id: req.admin.id, action: 'UPDATE_USER', entity_type: 'user', entity_id: user.id.toString(), old_value: oldValues, new_value: req.body, ip_address: req.ip });
    return ApiResponse.success(res, { ...user.toJSON(), password_hash: undefined }, 'User updated');
  } catch (err) { next(err); }
};

const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) throw ApiError.notFound('User not found');
    await user.update({ is_deleted: true, deleted_at: new Date() });
    await ActivityLog.create({ admin_id: req.admin.id, action: 'DELETE_USER', entity_type: 'user', entity_id: user.id.toString(), ip_address: req.ip });
    return ApiResponse.success(res, null, 'User deleted');
  } catch (err) { next(err); }
};

const updateUserStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const user = await User.findByPk(req.params.id);
    if (!user) throw ApiError.notFound('User not found');
    await user.update({ status });
    return ApiResponse.success(res, { id: user.id, status }, 'User status updated');
  } catch (err) { next(err); }
};

const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    const user = await User.findByPk(req.params.id);
    if (!user) throw ApiError.notFound('User not found');
    await user.update({ role });
    return ApiResponse.success(res, { id: user.id, role }, 'User role updated');
  } catch (err) { next(err); }
};

// ===== SETTINGS =====
const getSettings = async (req, res, next) => {
  try {
    const settings = await Setting.findAll({ order: [['group', 'ASC'], ['key', 'ASC']] });
    return ApiResponse.success(res, settings);
  } catch (err) { next(err); }
};

const updateSettings = async (req, res, next) => {
  try {
    // Accepts { settings: [{ key, value }] } or a single { key, value }
    const list = Array.isArray(req.body.settings) ? req.body.settings : [req.body];
    if (list.some((s) => !s?.key)) throw ApiError.badRequest('Each setting needs a key');
    for (const { key, value } of list) {
      // Not upsert(): that also resets type and is_public to their defaults.
      const row = await Setting.findOne({ where: { key } });
      if (row) await row.update({ value, updated_by: req.admin.id });
      else await Setting.create({ key, value, updated_by: req.admin.id });
    }
    await clearCache('/api/v1/settings');
    return ApiResponse.success(res, null, 'Settings updated');
  } catch (err) { next(err); }
};

// ===== FEATURE FLAGS =====
const getFeatureFlags = async (req, res, next) => {
  try {
    const flags = await FeatureFlag.findAll({ order: [['name', 'ASC']] });
    return ApiResponse.success(res, flags);
  } catch (err) { next(err); }
};

const updateFeatureFlag = async (req, res, next) => {
  try {
    const { name, is_enabled, description } = req.body;
    if (!name) throw ApiError.badRequest('Flag name is required');
    let flag = await FeatureFlag.findOne({ where: { name } });
    const values = { is_enabled: !!is_enabled, updated_by: req.admin.id, ...(description !== undefined && { description }) };
    flag = flag ? await flag.update(values) : await FeatureFlag.create({ name, ...values });
    await clearCache('/api/v1/settings');
    return ApiResponse.success(res, flag, 'Feature flag updated');
  } catch (err) { next(err); }
};

// ===== MEDIA =====
const getMedia = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const where = {};
    if (req.query.file_type) where.file_type = { [Op.like]: `${req.query.file_type}%` };
    const { count, rows } = await Media.findAndCountAll({ where, order: [['created_at', 'DESC']], limit, offset });
    return ApiResponse.paginated(res, rows, count, page, limit);
  } catch (err) { next(err); }
};

const uploadMedia = async (req, res, next) => {
  try {
    if (!req.file) throw ApiError.badRequest('No file provided');
    const result = await uploadFile(req.file, 'media', req.file.mimetype.startsWith('image/'));
    const media = await Media.create({
      file_name: req.file.originalname.replace(/\s+/g, '_'),
      original_name: req.file.originalname,
      file_url: result.url,
      s3_key: result.key,
      file_type: result.type,
      file_size: result.size,
      uploaded_by: req.admin.id,
    });
    return ApiResponse.created(res, media);
  } catch (err) { next(err); }
};

const deleteMedia = async (req, res, next) => {
  try {
    const media = await Media.findByPk(req.params.id);
    if (!media) throw ApiError.notFound('Media not found');
    await deleteFile(media.s3_key);
    await media.destroy();
    return ApiResponse.success(res, null, 'Media deleted');
  } catch (err) { next(err); }
};

// ===== ACTIVITY LOGS =====
const getLogs = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const where = {};
    if (req.query.action) where.action = { [Op.like]: `%${req.query.action}%` };
    if (req.query.entity_type) where.entity_type = req.query.entity_type;
    if (req.query.admin_id) where.admin_id = req.query.admin_id;
    const { count, rows } = await ActivityLog.findAndCountAll({
      where, order: [['created_at', 'DESC']], limit, offset,
      include: [{ model: Admin, as: 'admin', attributes: ['name', 'email'], required: false }],
    });
    return ApiResponse.paginated(res, rows, count, page, limit);
  } catch (err) { next(err); }
};

// ===== ADMINS MANAGEMENT =====
const getAdmins = async (req, res, next) => {
  try {
    const admins = await Admin.findAll({ attributes: { exclude: ['password_hash', 'totp_secret'] }, order: [['created_at', 'DESC']] });
    return ApiResponse.success(res, admins);
  } catch (err) { next(err); }
};

const createAdmin = async (req, res, next) => {
  try {
    const { email, password, name, role } = req.body;
    if (req.admin.role !== 'super_admin') throw ApiError.forbidden('Only super admins can create admins');
    const existing = await Admin.findOne({ where: { email } });
    if (existing) throw ApiError.conflict('Admin email already exists');
    const password_hash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const admin = await Admin.create({ email, password_hash, name, role: role || 'admin' });
    return ApiResponse.created(res, { ...admin.toJSON(), password_hash: undefined });
  } catch (err) { next(err); }
};

const updateAdmin = async (req, res, next) => {
  try {
    const admin = await Admin.findByPk(req.params.id);
    if (!admin) throw ApiError.notFound('Admin not found');
    if (req.body.password) req.body.password_hash = await bcrypt.hash(req.body.password, BCRYPT_ROUNDS);
    delete req.body.password;
    await admin.update(req.body);
    return ApiResponse.success(res, { ...admin.toJSON(), password_hash: undefined }, 'Admin updated');
  } catch (err) { next(err); }
};

const deleteAdmin = async (req, res, next) => {
  try {
    if (req.admin.role !== 'super_admin') throw ApiError.forbidden('Only super admins can delete admins');
    const admin = await Admin.findByPk(req.params.id);
    if (!admin) throw ApiError.notFound('Admin not found');
    if (admin.role === 'super_admin') throw ApiError.forbidden('Cannot delete super admin');
    await admin.destroy();
    return ApiResponse.success(res, null, 'Admin deleted');
  } catch (err) { next(err); }
};

// ===== TOTP =====
const setupTOTP = async (req, res, next) => {
  try {
    const secret = speakeasy.generateSecret({ name: `${require('../config/brand').name} Admin (${req.admin.email})` });
    await req.admin.update({ totp_secret: secret.base32 });
    const qrCode = await QRCode.toDataURL(secret.otpauth_url);
    return ApiResponse.success(res, { qrCode, secret: secret.base32 });
  } catch (err) { next(err); }
};

const enableTOTP = async (req, res, next) => {
  try {
    const { code } = req.body;
    const verified = speakeasy.totp.verify({ secret: req.admin.totp_secret, encoding: 'base32', token: code, window: 2 });
    if (!verified) throw ApiError.badRequest('Invalid TOTP code');
    await req.admin.update({ totp_enabled: true });
    return ApiResponse.success(res, null, 'TOTP enabled');
  } catch (err) { next(err); }
};

module.exports = {
  adminLogin, adminLogout,
  getDashboardStats, getDashboardCharts,
  getUsers, createUser, getUserById, updateUser, deleteUser, updateUserStatus, updateUserRole,
  getSettings, updateSettings,
  getFeatureFlags, updateFeatureFlag,
  getMedia, uploadMedia, deleteMedia,
  getLogs,
  getAdmins, createAdmin, updateAdmin, deleteAdmin,
  setupTOTP, enableTOTP,
};
