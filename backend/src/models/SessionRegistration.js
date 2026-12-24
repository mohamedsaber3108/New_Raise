// backend/src/models/SessionRegistration.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const SessionRegistration = sequelize.define('SessionRegistration', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  session_id: { type: DataTypes.UUID, allowNull: false },
  status: { type: DataTypes.ENUM('registered', 'waitlisted', 'cancelled', 'attended'), defaultValue: 'registered' },
}, { tableName: 'session_registrations', updatedAt: false });
module.exports = SessionRegistration;
