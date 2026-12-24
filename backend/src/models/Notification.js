// backend/src/models/Notification.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const Notification = sequelize.define('Notification', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  title: { type: DataTypes.STRING(300), allowNull: false },
  body: { type: DataTypes.TEXT, allowNull: true },
  type: { type: DataTypes.STRING(50), allowNull: true },
  link: { type: DataTypes.TEXT, allowNull: true },
  read: { type: DataTypes.BOOLEAN, defaultValue: false },
  data: { type: DataTypes.JSON, defaultValue: {} },
}, { tableName: 'notifications', updatedAt: false });
module.exports = Notification;
