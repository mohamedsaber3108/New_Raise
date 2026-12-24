// backend/src/models/ActivityLog.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const ActivityLog = sequelize.define('ActivityLog', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, allowNull: true },
  admin_id: { type: DataTypes.INTEGER, allowNull: true },
  action: { type: DataTypes.STRING(200), allowNull: false },
  entity_type: { type: DataTypes.STRING(100), allowNull: true },
  entity_id: { type: DataTypes.STRING(100), allowNull: true },
  old_value: { type: DataTypes.JSON, allowNull: true },
  new_value: { type: DataTypes.JSON, allowNull: true },
  ip_address: { type: DataTypes.STRING(45), allowNull: true },
}, { tableName: 'activity_logs', updatedAt: false });
module.exports = ActivityLog;
