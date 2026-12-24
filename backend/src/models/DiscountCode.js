// backend/src/models/DiscountCode.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const DiscountCode = sequelize.define('DiscountCode', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  code: { type: DataTypes.STRING(100), allowNull: false, unique: true },
  discount_percent: { type: DataTypes.DECIMAL(5, 2), allowNull: true },
  discount_fixed_cents: { type: DataTypes.INTEGER, allowNull: true },
  is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
  max_uses: { type: DataTypes.INTEGER, allowNull: true },
  used_count: { type: DataTypes.INTEGER, defaultValue: 0 },
  valid_from: { type: DataTypes.DATE, allowNull: true },
  valid_until: { type: DataTypes.DATE, allowNull: true },
}, { tableName: 'discount_codes' });

module.exports = DiscountCode;
