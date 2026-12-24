// backend/src/models/TicketProduct.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const TicketProduct = sequelize.define('TicketProduct', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING(200), allowNull: false },
  name_ar: { type: DataTypes.STRING(200), allowNull: true },
  description: { type: DataTypes.TEXT, allowNull: true },
  tier: { type: DataTypes.STRING(40), allowNull: true },
  price_cents: { type: DataTypes.INTEGER, allowNull: false },
  // Price for Egyptians and residents, in EGP piastres. NULL = no resident price.
  price_local_cents: { type: DataTypes.INTEGER, allowNull: true },
  early_bird_price_cents: { type: DataTypes.INTEGER, allowNull: true },
  early_bird_deadline: { type: DataTypes.DATE, allowNull: true },
  currency: { type: DataTypes.STRING(3), defaultValue: 'USD' },
  capacity: { type: DataTypes.INTEGER, allowNull: true },
  sold_count: { type: DataTypes.INTEGER, defaultValue: 0 },
  features: { type: DataTypes.JSON, defaultValue: [] },
  features_ar: { type: DataTypes.JSON, defaultValue: [] },
  is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
}, { tableName: 'ticket_products' });

module.exports = TicketProduct;
