// backend/src/controllers/user.controller.js
const bcrypt = require('bcrypt');
const { User, Session, Notification, Order, TicketProduct } = require('../models');
const { uploadFile } = require('../services/s3.service');
const { hashToken } = require('../utils/token');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const { getPagination } = require('../utils/paginate');

const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS) || 12;

const getMe = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password_hash'] },
    });
    return ApiResponse.success(res, user);
  } catch (err) { next(err); }
};

const updateMe = async (req, res, next) => {
  try {
    const { first_name, last_name, phone, bio, country, language } = req.body;
    await req.user.update({ first_name, last_name, phone, bio, country, language });
    return ApiResponse.success(res, req.user, 'Profile updated');
  } catch (err) { next(err); }
};

const deleteMe = async (req, res, next) => {
  try {
    await req.user.update({ is_deleted: true, deleted_at: new Date(), status: 'inactive' });
    await Session.update({ is_revoked: true }, { where: { user_id: req.user.id } });
    return ApiResponse.success(res, null, 'Account scheduled for deletion');
  } catch (err) { next(err); }
};

const uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) throw ApiError.badRequest('No file provided');
    const result = await uploadFile(req.file, 'avatars', true);
    await req.user.update({ avatar_url: result.url });
    return ApiResponse.success(res, { avatarUrl: result.url }, 'Avatar updated');
  } catch (err) { next(err); }
};

const changePassword = async (req, res, next) => {
  try {
    const { current_password, new_password } = req.body;
    if (!req.user.password_hash) throw ApiError.badRequest('No password set (OAuth account). Use OAuth to sign in.');
    const valid = await bcrypt.compare(current_password, req.user.password_hash);
    if (!valid) throw ApiError.badRequest('Current password is incorrect');
    const password_hash = await bcrypt.hash(new_password, BCRYPT_ROUNDS);
    await req.user.update({ password_hash });
    await Session.update({ is_revoked: true }, { where: { user_id: req.user.id } });
    return ApiResponse.success(res, null, 'Password updated. Please log in again.');
  } catch (err) { next(err); }
};

const getSessions = async (req, res, next) => {
  try {
    const sessions = await Session.findAll({
      where: { user_id: req.user.id, is_revoked: false },
      order: [['created_at', 'DESC']],
    });
    return ApiResponse.success(res, sessions);
  } catch (err) { next(err); }
};

const revokeSession = async (req, res, next) => {
  try {
    const session = await Session.findOne({ where: { id: req.params.id, user_id: req.user.id } });
    if (!session) throw ApiError.notFound('Session not found');
    await session.update({ is_revoked: true });
    return ApiResponse.success(res, null, 'Session revoked');
  } catch (err) { next(err); }
};

const getNotifications = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const { count, rows } = await Notification.findAndCountAll({
      where: { user_id: req.user.id },
      order: [['created_at', 'DESC']],
      limit, offset,
    });
    return ApiResponse.paginated(res, rows, count, page, limit);
  } catch (err) { next(err); }
};

const markNotificationRead = async (req, res, next) => {
  try {
    const n = await Notification.findOne({ where: { id: req.params.id, user_id: req.user.id } });
    if (!n) throw ApiError.notFound('Notification not found');
    await n.update({ read: true });
    return ApiResponse.success(res, n);
  } catch (err) { next(err); }
};

const clearNotifications = async (req, res, next) => {
  try {
    await Notification.update({ read: true }, { where: { user_id: req.user.id } });
    return ApiResponse.success(res, null, 'All notifications marked as read');
  } catch (err) { next(err); }
};

const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.findAll({
      where: { user_id: req.user.id },
      include: [{ model: TicketProduct, as: 'ticketProduct' }],
      order: [['created_at', 'DESC']],
    });
    return ApiResponse.success(res, orders);
  } catch (err) { next(err); }
};

module.exports = { getMe, updateMe, deleteMe, uploadAvatar, changePassword, getSessions, revokeSession, getNotifications, markNotificationRead, clearNotifications, getMyOrders };
