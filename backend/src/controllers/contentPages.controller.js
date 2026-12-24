// backend/src/controllers/contentPages.controller.js
const { ContentPage } = require('../models');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const { getPagination } = require('../utils/paginate');
const { clearCache } = require('../middleware/cache');

// slugify helper
const slugify = (str) =>
  str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');

// GET /content-pages  (public — only published)
const list = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const { rows: pages, count } = await ContentPage.findAndCountAll({
      where: { published: true },
      attributes: ['id', 'slug', 'title', 'title_ar', 'published', 'updated_at'],
      order: [['slug', 'ASC']],
      limit,
      offset,
    });
    return ApiResponse.success(res, pages, 'Content pages fetched', { page, limit, total: count });
  } catch (err) { next(err); }
};

// GET /content-pages/all  (admin — includes unpublished)
const listAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const { rows: pages, count } = await ContentPage.findAndCountAll({
      attributes: ['id', 'slug', 'title', 'title_ar', 'published', 'updated_at'],
      order: [['slug', 'ASC']],
      limit,
      offset,
    });
    return ApiResponse.success(res, pages, 'All content pages fetched', { page, limit, total: count });
  } catch (err) { next(err); }
};

// GET /content-pages/:slug  (public)
const getBySlug = async (req, res, next) => {
  try {
    const page = await ContentPage.findOne({
      where: { slug: req.params.slug, published: true },
    });
    if (!page) throw ApiError.notFound('Page not found');
    return ApiResponse.success(res, page);
  } catch (err) { next(err); }
};

// GET /content-pages/id/:id  (admin)
const getById = async (req, res, next) => {
  try {
    const page = await ContentPage.findByPk(req.params.id);
    if (!page) throw ApiError.notFound('Page not found');
    return ApiResponse.success(res, page);
  } catch (err) { next(err); }
};

// POST /content-pages  (admin)
const create = async (req, res, next) => {
  try {
    const { title, title_ar, slug, content, content_ar, published = true } = req.body;
    if (!title) throw ApiError.badRequest('Title is required');

    const finalSlug = slug ? slugify(slug) : slugify(title);

    const existing = await ContentPage.findOne({ where: { slug: finalSlug } });
    if (existing) throw ApiError.conflict(`Slug "${finalSlug}" is already in use`);

    const page = await ContentPage.create({ title, title_ar, slug: finalSlug, content, content_ar, published });
    await clearCache('content-pages:*');
    return ApiResponse.created(res, page);
  } catch (err) { next(err); }
};

// PUT /content-pages/:id  (admin)
const update = async (req, res, next) => {
  try {
    const page = await ContentPage.findByPk(req.params.id);
    if (!page) throw ApiError.notFound('Page not found');

    const { title, title_ar, slug, content, content_ar, published } = req.body;

    // If slug is changing, check it's not taken
    if (slug && slug !== page.slug) {
      const newSlug = slugify(slug);
      const existing = await ContentPage.findOne({ where: { slug: newSlug } });
      if (existing && existing.id !== page.id) throw ApiError.conflict(`Slug "${newSlug}" is already in use`);
      req.body.slug = newSlug;
    }

    await page.update({
      ...(title !== undefined && { title }),
      ...(title_ar !== undefined && { title_ar }),
      ...(slug !== undefined && { slug: slugify(slug) }),
      ...(content !== undefined && { content }),
      ...(content_ar !== undefined && { content_ar }),
      ...(published !== undefined && { published }),
    });

    await clearCache('content-pages:*');
    return ApiResponse.success(res, page, 'Page updated');
  } catch (err) { next(err); }
};

// DELETE /content-pages/:id  (admin)
const remove = async (req, res, next) => {
  try {
    const page = await ContentPage.findByPk(req.params.id);
    if (!page) throw ApiError.notFound('Page not found');
    await page.destroy();
    await clearCache('content-pages:*');
    return ApiResponse.success(res, null, 'Page deleted');
  } catch (err) { next(err); }
};

module.exports = { list, listAll, getBySlug, getById, create, update, remove };
