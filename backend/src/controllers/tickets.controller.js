// backend/src/controllers/tickets.controller.js
const { TicketProduct, Order, DiscountCode, User } = require('../models');
const { emailQueue } = require('../jobs/queue');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const { v4: uuidv4 } = require('uuid');
const QRCode = require('qrcode');
const logger = require('../utils/logger');

const listProducts = async (req, res, next) => {
  try {
    const where = { is_active: true };
    const products = await TicketProduct.findAll({ where, order: [['price_cents', 'ASC']] });
    return ApiResponse.success(res, products);
  } catch (err) { next(err); }
};

const getProduct = async (req, res, next) => {
  try {
    const product = await TicketProduct.findByPk(req.params.id);
    if (!product) throw ApiError.notFound('Ticket product not found');
    return ApiResponse.success(res, product);
  } catch (err) { next(err); }
};

const validateDiscount = async (req, res, next) => {
  try {
    const { code, ticket_product_id } = req.body;
    const discount = await DiscountCode.findOne({ where: { code: code.toUpperCase(), is_active: true } });

    if (!discount) throw ApiError.badRequest('Invalid discount code');
    const now = new Date();
    if (discount.valid_from && discount.valid_from > now) throw ApiError.badRequest('Discount code not yet valid');
    if (discount.valid_until && discount.valid_until < now) throw ApiError.badRequest('Discount code has expired');
    if (discount.max_uses && discount.used_count >= discount.max_uses) throw ApiError.badRequest('Discount code has reached maximum uses');

    const product = await TicketProduct.findByPk(ticket_product_id);
    if (!product) throw ApiError.notFound('Ticket not found');

    let effectivePrice = product.price_cents;
    if (product.early_bird_price_cents && product.early_bird_deadline > now) effectivePrice = product.early_bird_price_cents;

    const discountAmount = discount.discount_percent
      ? Math.floor(effectivePrice * discount.discount_percent / 100)
      : Math.min(discount.discount_fixed_cents || 0, effectivePrice);

    return ApiResponse.success(res, {
      valid: true,
      discount_amount_cents: discountAmount,
      final_price_cents: effectivePrice - discountAmount,
    });
  } catch (err) { next(err); }
};

const createOrder = async (req, res, next) => {
  try {
    const { ticket_product_id, quantity = 1, discount_code } = req.body;

    const product = await TicketProduct.findByPk(ticket_product_id);
    if (!product || !product.is_active) throw ApiError.notFound('Ticket not available');
    if (product.capacity && product.sold_count + quantity > product.capacity) throw ApiError.conflict('Not enough tickets available');

    const now = new Date();
    let unitPrice = product.price_cents;
    if (product.early_bird_price_cents && product.early_bird_deadline > now) unitPrice = product.early_bird_price_cents;

    let discountAmount = 0;
    let validCode = null;
    if (discount_code) {
      validCode = await DiscountCode.findOne({ where: { code: discount_code.toUpperCase(), is_active: true } });
      if (validCode) {
        discountAmount = validCode.discount_percent
          ? Math.floor(unitPrice * quantity * validCode.discount_percent / 100)
          : Math.min(validCode.discount_fixed_cents || 0, unitPrice * quantity);
        await validCode.increment('used_count');
      }
    }

    const total_cents = Math.max(0, unitPrice * quantity - discountAmount);

    // Generate QR code
    const orderId = uuidv4();
    const qrData = JSON.stringify({ orderId, userId: req.user.uuid, product: product.name });
    const qrCode = await QRCode.toDataURL(qrData);

    const order = await Order.create({
      id: orderId,
      user_id: req.user.id,
      ticket_product_id: product.id,
      quantity,
      total_cents,
      discount_code: discount_code || null,
      discount_amount_cents: discountAmount,
      qr_code: qrCode,
      status: total_cents === 0 ? 'paid' : 'pending',
    });

    let clientSecret = null;
    if (total_cents === 0) {
      await product.increment('sold_count', { by: quantity });
      await emailQueue.add({
        type: 'ticketConfirmation',
        to: req.user.email,
        data: {
          firstName: req.user.first_name, ticketName: product.name,
          orderId: order.id, amount: 'FREE', qrCode,
        },
      });
    } else {
      // Create Stripe PaymentIntent
      try {
        const { createPaymentIntent } = require('./stripe.controller');
        clientSecret = await createPaymentIntent(order, total_cents, product.currency || 'USD');
      } catch (stripeErr) {
        // If Stripe is not configured, return order without clientSecret
        logger.warn('Stripe not configured — order created without PaymentIntent');
      }
    }

    return ApiResponse.created(res, {
      orderId: order.id,
      order,
      total_cents,
      requiresPayment: total_cents > 0,
      clientSecret, // null for free tickets or if Stripe not configured
    });
  } catch (err) { next(err); }
};

// Admin operations
const createProduct = async (req, res, next) => {
  try {
    const product = await TicketProduct.create(req.body);
    return ApiResponse.created(res, product);
  } catch (err) { next(err); }
};

const updateProduct = async (req, res, next) => {
  try {
    const product = await TicketProduct.findByPk(req.params.id);
    if (!product) throw ApiError.notFound('Ticket product not found');
    await product.update(req.body);
    return ApiResponse.success(res, product, 'Ticket updated');
  } catch (err) { next(err); }
};

const deleteProduct = async (req, res, next) => {
  try {
    const product = await TicketProduct.findByPk(req.params.id);
    if (!product) throw ApiError.notFound('Ticket product not found');
    await product.destroy();
    return ApiResponse.success(res, null, 'Ticket deleted');
  } catch (err) { next(err); }
};

module.exports = { listProducts, getProduct, validateDiscount, createOrder, createProduct, updateProduct, deleteProduct };
