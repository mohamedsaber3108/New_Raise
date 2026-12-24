// backend/src/controllers/speakers.controller.js
const { Speaker } = require('../models');
const { uploadFile } = require('../services/s3.service');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const { getPagination, getSorting } = require('../utils/paginate');
const { Op } = require('sequelize');

const list = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const order = getSorting(req.query, ['name', 'created_at', 'category'], 'created_at');
    const where = { status: 'active' };
    if (req.query.featured === 'true') where.featured = true;
    if (req.query.category) where.category = req.query.category;
    if (req.query.search) where.name = { [Op.like]: `%${req.query.search}%` };

    const { count, rows } = await Speaker.findAndCountAll({ where, order, limit, offset });
    return ApiResponse.paginated(res, rows, count, page, limit);
  } catch (err) { next(err); }
};

const getById = async (req, res, next) => {
  try {
    const speaker = await Speaker.findOne({ where: { id: req.params.id, status: 'active' } });
    if (!speaker) throw ApiError.notFound('Speaker not found');
    return ApiResponse.success(res, speaker);
  } catch (err) { next(err); }
};

const create = async (req, res, next) => {
  try {
    let photo_url = req.body.photo_url;
    if (req.file) {
      const result = await uploadFile(req.file, 'speakers', true);
      photo_url = result.url;
    }
    const speaker = await Speaker.create({ ...req.body, photo_url });
    return ApiResponse.created(res, speaker);
  } catch (err) { next(err); }
};

const update = async (req, res, next) => {
  try {
    const speaker = await Speaker.findByPk(req.params.id);
    if (!speaker) throw ApiError.notFound('Speaker not found');
    let photo_url = speaker.photo_url;
    if (req.file) {
      const result = await uploadFile(req.file, 'speakers', true);
      photo_url = result.url;
    }
    await speaker.update({ ...req.body, photo_url });
    return ApiResponse.success(res, speaker, 'Speaker updated');
  } catch (err) { next(err); }
};

const remove = async (req, res, next) => {
  try {
    const speaker = await Speaker.findByPk(req.params.id);
    if (!speaker) throw ApiError.notFound('Speaker not found');
    await speaker.destroy();
    return ApiResponse.success(res, null, 'Speaker deleted');
  } catch (err) { next(err); }
};

module.exports = { list, getById, create, update, remove };
