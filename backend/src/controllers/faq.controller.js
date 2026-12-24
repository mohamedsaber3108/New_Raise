// backend/src/controllers/faq.controller.js
const { FAQ } = require('../models');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');

const list = async (req, res, next) => {
  try {
    const where = { published: true };
    if (req.query.category) where.category = req.query.category;
    const faqs = await FAQ.findAll({ where, order: [['sort_order', 'ASC'], ['created_at', 'ASC']] });
    return ApiResponse.success(res, faqs);
  } catch (err) { next(err); }
};

const create = async (req, res, next) => {
  try {
    const faq = await FAQ.create(req.body);
    return ApiResponse.created(res, faq);
  } catch (err) { next(err); }
};

const update = async (req, res, next) => {
  try {
    const faq = await FAQ.findByPk(req.params.id);
    if (!faq) throw ApiError.notFound('FAQ not found');
    await faq.update(req.body);
    return ApiResponse.success(res, faq);
  } catch (err) { next(err); }
};

const remove = async (req, res, next) => {
  try {
    const faq = await FAQ.findByPk(req.params.id);
    if (!faq) throw ApiError.notFound('FAQ not found');
    await faq.destroy();
    return ApiResponse.success(res, null, 'FAQ deleted');
  } catch (err) { next(err); }
};

module.exports = { list, create, update, remove };
