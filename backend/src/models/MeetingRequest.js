// backend/src/models/MeetingRequest.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const MeetingRequest = sequelize.define('MeetingRequest', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  requester_id: { type: DataTypes.INTEGER, allowNull: false },
  target_id: { type: DataTypes.INTEGER, allowNull: false },
  requester_company_id: { type: DataTypes.UUID, allowNull: true },
  target_company_id: { type: DataTypes.UUID, allowNull: true },
  message: { type: DataTypes.TEXT, allowNull: true },
  proposed_time: { type: DataTypes.STRING(100), allowNull: true },
  meeting_day: { type: DataTypes.INTEGER, allowNull: true },
  meeting_slot: { type: DataTypes.STRING(50), allowNull: true },
  status: { type: DataTypes.ENUM('pending', 'accepted', 'declined', 'cancelled', 'completed'), defaultValue: 'pending' },
}, { tableName: 'meeting_requests', indexes: [{ fields: ['requester_id'] }, { fields: ['target_id'] }, { fields: ['status'] }] });

module.exports = MeetingRequest;
