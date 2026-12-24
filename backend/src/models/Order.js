// backend/src/models/Order.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Order = sequelize.define('Order', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  ticket_product_id: { type: DataTypes.UUID, allowNull: false },
  quantity: { type: DataTypes.INTEGER, defaultValue: 1 },
  total_cents: { type: DataTypes.INTEGER, allowNull: false },
  currency: { type: DataTypes.STRING(3), defaultValue: 'USD' },
  status: { type: DataTypes.ENUM('pending', 'paid', 'cancelled', 'refunded'), defaultValue: 'pending' },
  payment_intent_id: { type: DataTypes.STRING(255), allowNull: true },
  discount_code: { type: DataTypes.STRING(100), allowNull: true },
  discount_amount_cents: { type: DataTypes.INTEGER, defaultValue: 0 },
  qr_code: { type: DataTypes.TEXT, allowNull: true },
}, { tableName: 'orders', indexes: [{ fields: ['user_id'] }, { fields: ['status'] }] });

module.exports = Order;
