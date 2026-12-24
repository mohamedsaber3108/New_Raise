// backend/src/controllers/sessions.controller.js
const { ProgramSession, Track, SessionRegistration, User } = require('../models');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const { getPagination } = require('../utils/paginate');
const { Op } = require('sequelize');

const list = async (req, res, next) => {
  try {
    const where = {};
    if (req.query.day) where.day = parseInt(req.query.day);
    if (req.query.session_type) where.session_type = req.query.session_type;
    if (req.query.track_id) where.track_id = req.query.track_id;
    if (req.query.status) where.status = req.query.status;

    const sessions = await ProgramSession.findAll({
      where,
      include: [{ model: Track, as: 'track' }],
      order: [['day', 'ASC'], ['start_time', 'ASC']],
    });
    return ApiResponse.success(res, sessions);
  } catch (err) { next(err); }
};

const getById = async (req, res, next) => {
  try {
    const session = await ProgramSession.findByPk(req.params.id, {
      include: [{ model: Track, as: 'track' }],
    });
    if (!session) throw ApiError.notFound('Session not found');
    return ApiResponse.success(res, session);
  } catch (err) { next(err); }
};

const create = async (req, res, next) => {
  try {
    const session = await ProgramSession.create(req.body);
    return ApiResponse.created(res, session);
  } catch (err) { next(err); }
};

const update = async (req, res, next) => {
  try {
    const session = await ProgramSession.findByPk(req.params.id);
    if (!session) throw ApiError.notFound('Session not found');
    await session.update(req.body);
    return ApiResponse.success(res, session, 'Session updated');
  } catch (err) { next(err); }
};

const remove = async (req, res, next) => {
  try {
    const session = await ProgramSession.findByPk(req.params.id);
    if (!session) throw ApiError.notFound('Session not found');
    await session.destroy();
    return ApiResponse.success(res, null, 'Session deleted');
  } catch (err) { next(err); }
};

const register = async (req, res, next) => {
  try {
    const session = await ProgramSession.findByPk(req.params.id);
    if (!session) throw ApiError.notFound('Session not found');
    if (session.capacity && session.booked_count >= session.capacity) throw ApiError.conflict('Session is full');

    const existing = await SessionRegistration.findOne({ where: { session_id: session.id, user_id: req.user.id } });
    if (existing) {
      if (existing.status === 'cancelled') {
        await existing.update({ status: 'registered' });
        await session.increment('booked_count');
        return ApiResponse.success(res, existing, 'Re-registered for session');
      }
      throw ApiError.conflict('Already registered for this session');
    }

    const reg = await SessionRegistration.create({ user_id: req.user.id, session_id: session.id });
    await session.increment('booked_count');
    return ApiResponse.created(res, reg, 'Registered for session');
  } catch (err) { next(err); }
};

const unregister = async (req, res, next) => {
  try {
    const reg = await SessionRegistration.findOne({ where: { session_id: req.params.id, user_id: req.user.id } });
    if (!reg) throw ApiError.notFound('Registration not found');
    await reg.update({ status: 'cancelled' });
    await ProgramSession.decrement('booked_count', { where: { id: req.params.id } });
    return ApiResponse.success(res, null, 'Unregistered from session');
  } catch (err) { next(err); }
};

module.exports = { list, getById, create, update, remove, register, unregister };
