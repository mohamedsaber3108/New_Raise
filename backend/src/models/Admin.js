// backend/src/models/Admin.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Admin = sequelize.define('Admin', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  email: { type: DataTypes.STRING(255), allowNull: false, unique: true },
  password_hash: { type: DataTypes.STRING(255), allowNull: false },
  name: { type: DataTypes.STRING(200), allowNull: false },
  role: { type: DataTypes.ENUM('super_admin', 'admin', 'moderator'), defaultValue: 'admin' },
  permissions: { type: DataTypes.JSON, defaultValue: {} },
  totp_secret: { type: DataTypes.STRING(255), allowNull: true },
  totp_enabled: { type: DataTypes.BOOLEAN, defaultValue: false },
  is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
  last_login: { type: DataTypes.DATE, allowNull: true },
}, { tableName: 'admins' });

module.exports = Admin;
