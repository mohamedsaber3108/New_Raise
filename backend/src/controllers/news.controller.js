// backend/src/controllers/news.controller.js
const { NewsPost } = require('../models');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const { getPagination } = require('../utils/paginate');
const { Op } = require('sequelize');

const list = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const where = { published: true };
    if (req.query.search) where.title = { [Op.like]: `%${req.query.search}%` };
    const { count, rows } = await NewsPost.findAndCountAll({ where, order: [['published_at', 'DESC']], limit, offset });
    return ApiResponse.paginated(res, rows, count, page, limit);
  } catch (err) { next(err); }
};

const getBySlug = async (req, res, next) => {
  try {
    const post = await NewsPost.findOne({ where: { slug: req.params.slug, published: true } });
    if (!post) throw ApiError.notFound('Article not found');
    return ApiResponse.success(res, post);
  } catch (err) { next(err); }
};

const create = async (req, res, next) => {
  try {
    const { title } = req.body;
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Date.now();
    const post = await NewsPost.create({ ...req.body, slug, author_id: req.admin?.id || null });
    return ApiResponse.created(res, post);
  } catch (err) { next(err); }
};

const update = async (req, res, next) => {
  try {
    const post = await NewsPost.findByPk(req.params.id);
    if (!post) throw ApiError.notFound('Article not found');
    await post.update(req.body);
    return ApiResponse.success(res, post, 'Article updated');
  } catch (err) { next(err); }
};

const remove = async (req, res, next) => {
  try {
    const post = await NewsPost.findByPk(req.params.id);
    if (!post) throw ApiError.notFound('Article not found');
    await post.destroy();
    return ApiResponse.success(res, null, 'Article deleted');
  } catch (err) { next(err); }
};

module.exports = { list, getBySlug, create, update, remove };
