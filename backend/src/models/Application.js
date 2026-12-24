// backend/src/models/Application.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Application = sequelize.define('Application', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  ref_code: { type: DataTypes.STRING(16), allowNull: false, unique: true },
  type: { type: DataTypes.STRING(40), allowNull: false },
  status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'new' },
  full_name: { type: DataTypes.STRING(200), allowNull: true },
  email: { type: DataTypes.STRING(255), allowNull: false },
  phone: { type: DataTypes.STRING(40), allowNull: true },
  organisation: { type: DataTypes.STRING(300), allowNull: true },
  country: { type: DataTypes.STRING(100), allowNull: true },
  language: { type: DataTypes.STRING(2), defaultValue: 'en' },
  answers: { type: DataTypes.JSON, defaultValue: {} },
  admin_notes: { type: DataTypes.TEXT, allowNull: true },
  consent_at: { type: DataTypes.DATE, allowNull: false },
}, { tableName: 'applications', indexes: [{ fields: ['type'] }, { fields: ['status'] }, { fields: ['email'] }] });

module.exports = Application;
