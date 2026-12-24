// backend/src/models/Session.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Session = sequelize.define('Session', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  token_hash: { type: DataTypes.STRING(255), allowNull: false },
  refresh_token_hash: { type: DataTypes.STRING(255), allowNull: true },
  expires_at: { type: DataTypes.DATE, allowNull: false },
  ip_address: { type: DataTypes.STRING(45), allowNull: true },
  user_agent: { type: DataTypes.TEXT, allowNull: true },
  is_revoked: { type: DataTypes.BOOLEAN, defaultValue: false },
}, { tableName: 'sessions', updatedAt: false });

module.exports = Session;
