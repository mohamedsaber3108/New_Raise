// backend/src/models/FeatureFlag.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const FeatureFlag = sequelize.define('FeatureFlag', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(200), allowNull: false, unique: true },
  is_enabled: { type: DataTypes.BOOLEAN, defaultValue: false },
  description: { type: DataTypes.TEXT, allowNull: true },
  updated_by: { type: DataTypes.INTEGER, allowNull: true },
}, { tableName: 'feature_flags', createdAt: false });
module.exports = FeatureFlag;
