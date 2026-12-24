// backend/src/controllers/companies.controller.js
const { Company, User } = require('../models');
const { uploadFile } = require('../services/s3.service');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const { getPagination, getSorting } = require('../utils/paginate');
const { Op } = require('sequelize');

const list = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const where = { status: { [Op.in]: ['active', 'approved'] } };
    if (req.query.type) where.type = req.query.type;
    if (req.query.sector) where.sector = req.query.sector;
    if (req.query.stage) where.stage = req.query.stage;
    if (req.query.country) where.country = req.query.country;
    if (req.query.featured === 'true') where.featured = true;
    if (req.query.search) where.name = { [Op.like]: `%${req.query.search}%` };

    const { count, rows } = await Company.findAndCountAll({
      where,
      order: [['featured', 'DESC'], ['created_at', 'DESC']],
      limit, offset,
    });
    return ApiResponse.paginated(res, rows, count, page, limit);
  } catch (err) { next(err); }
};

const getById = async (req, res, next) => {
  try {
    const company = await Company.findByPk(req.params.id, {
      include: [{ model: User, as: 'owner', attributes: ['uuid', 'first_name', 'last_name', 'email'] }],
    });
    if (!company) throw ApiError.notFound('Company not found');
    return ApiResponse.success(res, company);
  } catch (err) { next(err); }
};

const create = async (req, res, next) => {
  try {
    let logo_url = req.body.logo_url;
    if (req.file) {
      const result = await uploadFile(req.file, 'companies', true);
      logo_url = result.url;
    }
    const company = await Company.create({ ...req.body, logo_url, user_id: req.user?.id || null });
    return ApiResponse.created(res, company);
  } catch (err) { next(err); }
};

const update = async (req, res, next) => {
  try {
    const company = await Company.findByPk(req.params.id);
    if (!company) throw ApiError.notFound('Company not found');
    let logo_url = company.logo_url;
    if (req.file) {
      const result = await uploadFile(req.file, 'companies', true);
      logo_url = result.url;
    }
    await company.update({ ...req.body, logo_url });
    return ApiResponse.success(res, company, 'Company updated');
  } catch (err) { next(err); }
};

const remove = async (req, res, next) => {
  try {
    const company = await Company.findByPk(req.params.id);
    if (!company) throw ApiError.notFound('Company not found');
    await company.destroy();
    return ApiResponse.success(res, null, 'Company deleted');
  } catch (err) { next(err); }
};

module.exports = { list, getById, create, update, remove };
