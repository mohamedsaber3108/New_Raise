// backend/src/controllers/discounts.controller.js
const { DiscountCode, Order } = require('../models');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const { getPagination } = require('../utils/paginate');
const { Op } = require('sequelize');

// GET /discounts  (admin)
const list = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const { active } = req.query;

    const where = {};
    if (active === 'true') where.is_active = true;
    if (active === 'false') where.is_active = false;

    const { rows: codes, count } = await DiscountCode.findAndCountAll({
      where,
      order: [['created_at', 'DESC']],
      limit,
      offset,
    });

    // Attach usage stats
    const codesWithStats = codes.map(c => ({
      ...c.toJSON(),
      uses_remaining: c.max_uses ? c.max_uses - c.used_count : null,
      is_expired: c.valid_until ? new Date(c.valid_until) < new Date() : false,
    }));

    return ApiResponse.success(res, codesWithStats, 'Discount codes fetched', { page, limit, total: count });
  } catch (err) { next(err); }
};

// GET /discounts/:id  (admin)
const getById = async (req, res, next) => {
  try {
    const code = await DiscountCode.findByPk(req.params.id);
    if (!code) throw ApiError.notFound('Discount code not found');

    // Count orders using this code
    const orderCount = await Order.count({ where: { discount_code: code.code } });

    return ApiResponse.success(res, { ...code.toJSON(), order_count: orderCount });
  } catch (err) { next(err); }
};

// POST /discounts  (admin)
const create = async (req, res, next) => {
  try {
    const {
      code,
      discount_percent,
      discount_fixed_cents,
      max_uses,
      valid_from,
      valid_until,
      is_active = true,
    } = req.body;

    if (!code) throw ApiError.badRequest('Code is required');
    if (!discount_percent && !discount_fixed_cents) {
      throw ApiError.badRequest('Either discount_percent or discount_fixed_cents is required');
    }
    if (discount_percent && discount_fixed_cents) {
      throw ApiError.badRequest('Use either discount_percent or discount_fixed_cents, not both');
    }

    const existing = await DiscountCode.findOne({ where: { code: code.toUpperCase() } });
    if (existing) throw ApiError.conflict('Discount code already exists');

    const discountCode = await DiscountCode.create({
      code: code.toUpperCase().trim(),
      discount_percent: discount_percent || null,
      discount_fixed_cents: discount_fixed_cents || null,
      max_uses: max_uses || null,
      valid_from: valid_from || null,
      valid_until: valid_until || null,
      is_active,
    });

    return ApiResponse.created(res, discountCode);
  } catch (err) { next(err); }
};

// PUT /discounts/:id  (admin)
const update = async (req, res, next) => {
  try {
    const discountCode = await DiscountCode.findByPk(req.params.id);
    if (!discountCode) throw ApiError.notFound('Discount code not found');

    const {
      discount_percent,
      discount_fixed_cents,
      max_uses,
      valid_from,
      valid_until,
      is_active,
    } = req.body;

    await discountCode.update({
      ...(discount_percent !== undefined && { discount_percent }),
      ...(discount_fixed_cents !== undefined && { discount_fixed_cents }),
      ...(max_uses !== undefined && { max_uses }),
      ...(valid_from !== undefined && { valid_from }),
      ...(valid_until !== undefined && { valid_until }),
      ...(is_active !== undefined && { is_active }),
    });

    return ApiResponse.success(res, discountCode, 'Discount code updated');
  } catch (err) { next(err); }
};

// DELETE /discounts/:id  (admin)
const remove = async (req, res, next) => {
  try {
    const discountCode = await DiscountCode.findByPk(req.params.id);
    if (!discountCode) throw ApiError.notFound('Discount code not found');

    // Soft delete — just deactivate if it's been used
    if (discountCode.used_count > 0) {
      await discountCode.update({ is_active: false });
      return ApiResponse.success(res, null, 'Discount code deactivated (has existing uses)');
    }

    await discountCode.destroy();
    return ApiResponse.success(res, null, 'Discount code deleted');
  } catch (err) { next(err); }
};

// PUT /discounts/:id/toggle  (admin) — quick enable/disable
const toggle = async (req, res, next) => {
  try {
    const discountCode = await DiscountCode.findByPk(req.params.id);
    if (!discountCode) throw ApiError.notFound('Discount code not found');
    await discountCode.update({ is_active: !discountCode.is_active });
    return ApiResponse.success(res, discountCode, `Code ${discountCode.is_active ? 'activated' : 'deactivated'}`);
  } catch (err) { next(err); }
};

module.exports = { list, getById, create, update, remove, toggle };
