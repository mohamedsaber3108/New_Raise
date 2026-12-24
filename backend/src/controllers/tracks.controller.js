// backend/src/controllers/tracks.controller.js
const { Track, ProgramSession } = require('../models');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const { getPagination, getSorting } = require('../utils/paginate');
const { clearCache } = require('../middleware/cache');

// GET /tracks
const list = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const { rows: tracks, count } = await Track.findAndCountAll({
      order: [['name', 'ASC']],
      limit,
      offset,
    });
    return ApiResponse.success(res, tracks, 'Tracks fetched', { page, limit, total: count });
  } catch (err) { next(err); }
};

// GET /tracks/:id
const getById = async (req, res, next) => {
  try {
    const track = await Track.findByPk(req.params.id, {
      include: [{ model: ProgramSession, as: 'sessions', attributes: ['id', 'title', 'day', 'start_time', 'session_type'] }],
    });
    if (!track) throw ApiError.notFound('Track not found');
    return ApiResponse.success(res, track);
  } catch (err) { next(err); }
};

// POST /tracks  (admin)
const create = async (req, res, next) => {
  try {
    const { name, name_ar, description, color } = req.body;
    if (!name) throw ApiError.badRequest('Track name is required');
    const track = await Track.create({ name, name_ar, description, color });
    await clearCache('tracks:*');
    return ApiResponse.created(res, track);
  } catch (err) { next(err); }
};

// PUT /tracks/:id  (admin)
const update = async (req, res, next) => {
  try {
    const track = await Track.findByPk(req.params.id);
    if (!track) throw ApiError.notFound('Track not found');
    const { name, name_ar, description, color } = req.body;
    await track.update({ name, name_ar, description, color });
    await clearCache('tracks:*');
    return ApiResponse.success(res, track, 'Track updated');
  } catch (err) { next(err); }
};

// DELETE /tracks/:id  (admin)
const remove = async (req, res, next) => {
  try {
    const track = await Track.findByPk(req.params.id);
    if (!track) throw ApiError.notFound('Track not found');
    await track.destroy();
    await clearCache('tracks:*');
    return ApiResponse.success(res, null, 'Track deleted');
  } catch (err) { next(err); }
};

module.exports = { list, getById, create, update, remove };
