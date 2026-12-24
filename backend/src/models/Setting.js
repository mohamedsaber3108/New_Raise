// backend/src/models/Setting.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const Setting = sequelize.define('Setting', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  key: { type: DataTypes.STRING(200), allowNull: false, unique: true },
  value: { type: DataTypes.TEXT('long'), allowNull: true },
  type: { type: DataTypes.ENUM('string', 'number', 'boolean', 'json'), defaultValue: 'string' },
  group: { type: DataTypes.STRING(100), allowNull: true },
  is_public: { type: DataTypes.BOOLEAN, defaultValue: false },
  updated_by: { type: DataTypes.INTEGER, allowNull: true },
}, { tableName: 'settings', createdAt: false });
module.exports = Setting;
