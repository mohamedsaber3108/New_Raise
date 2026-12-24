// backend/src/routes/v1/admin.routes.js
const express = require('express');
const router = express.Router();
const admin = require('../../controllers/admin.controller');
const { authenticateAdmin } = require('../../middleware/auth');
const { requireAdminRole } = require('../../middleware/role');
const { authLimiter } = require('../../middleware/rateLimiter');
const upload = require('../../middleware/upload');
const Joi = require('joi');
const validate = require('../../middleware/validate');

// ===== AUTH =====
router.post('/auth/login', authLimiter, validate(Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
  totp_code: Joi.string().length(6).optional(),
})), admin.adminLogin);
router.post('/auth/logout', authenticateAdmin, admin.adminLogout);
router.get('/auth/totp/setup', authenticateAdmin, admin.setupTOTP);
router.post('/auth/totp/enable', authenticateAdmin, validate(Joi.object({ code: Joi.string().length(6).required() })), admin.enableTOTP);

// All routes below require admin auth
router.use(authenticateAdmin);

// ===== DASHBOARD =====
router.get('/dashboard/stats', admin.getDashboardStats);
router.get('/dashboard/charts', admin.getDashboardCharts);

// ===== USERS =====
router.get('/users', admin.getUsers);
router.post('/users', admin.createUser);
router.get('/users/:id', admin.getUserById);
router.put('/users/:id', admin.updateUser);
router.delete('/users/:id', admin.deleteUser);
router.put('/users/:id/status', admin.updateUserStatus);
router.put('/users/:id/role', admin.updateUserRole);

// ===== ADMINS =====
router.get('/admins', requireAdminRole('super_admin', 'admin'), admin.getAdmins);
router.post('/admins', requireAdminRole('super_admin'), admin.createAdmin);
router.put('/admins/:id', requireAdminRole('super_admin'), admin.updateAdmin);
router.delete('/admins/:id', requireAdminRole('super_admin'), admin.deleteAdmin);

// ===== SETTINGS =====
router.get('/settings', admin.getSettings);
router.put('/settings', admin.updateSettings);

// ===== FEATURE FLAGS =====
router.get('/feature-flags', admin.getFeatureFlags);
router.put('/feature-flags', admin.updateFeatureFlag);

// ===== MEDIA =====
router.get('/media', admin.getMedia);
router.post('/media', upload.single('file'), admin.uploadMedia);
router.delete('/media/:id', admin.deleteMedia);

// ===== LOGS =====
router.get('/logs', admin.getLogs);

module.exports = router;

// Analytics alias — maps /admin/analytics to dashboard stats + charts combined
router.get('/analytics', async (req, res, next) => {
  try {
    // Re-use the same controller logic inline as a combined endpoint
    const { User, Order, Speaker, Company, ProgramSession } = require('../../models');
    const { Op, fn, col, literal } = require('sequelize');
    const ApiResponse = require('../../utils/ApiResponse');
    const [totalUsers, activeToday, totalOrders, totalRevenue, totalSpeakers] = await Promise.all([
      User.count({ where: { is_deleted: false } }),
      User.count({ where: { last_login: { [Op.gte]: new Date(Date.now() - 86400000) } } }),
      Order.count({ where: { status: 'paid' } }),
      Order.sum('total_cents', { where: { status: 'paid' } }),
      Speaker.count({ where: { status: 'active' } }),
    ]);
    return ApiResponse.success(res, {
      totalUsers, activeToday, totalOrders,
      totalRevenue: (totalRevenue || 0) / 100,
      totalSpeakers,
    });
  } catch (err) { next(err); }
});
