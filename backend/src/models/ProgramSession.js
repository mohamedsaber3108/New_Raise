// backend/src/models/ProgramSession.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ProgramSession = sequelize.define('ProgramSession', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  title: { type: DataTypes.STRING(500), allowNull: false },
  title_ar: { type: DataTypes.STRING(500), allowNull: true },
  description: { type: DataTypes.TEXT, allowNull: true },
  session_type: { type: DataTypes.ENUM('keynote', 'panel', 'workshop', 'pitch', 'networking', 'fireside', 'roundtable'), allowNull: true },
  day: { type: DataTypes.INTEGER, allowNull: true },
  start_time: { type: DataTypes.STRING(10), allowNull: true },
  end_time: { type: DataTypes.STRING(10), allowNull: true },
  venue: { type: DataTypes.STRING(200), allowNull: true },
  capacity: { type: DataTypes.INTEGER, allowNull: true },
  booked_count: { type: DataTypes.INTEGER, defaultValue: 0 },
  track_id: { type: DataTypes.UUID, allowNull: true },
  speaker_ids: { type: DataTypes.JSON, defaultValue: [] },
  status: { type: DataTypes.ENUM('scheduled', 'live', 'completed', 'cancelled'), defaultValue: 'scheduled' },
}, { tableName: 'program_sessions', indexes: [{ fields: ['day'] }, { fields: ['status'] }] });

module.exports = ProgramSession;
