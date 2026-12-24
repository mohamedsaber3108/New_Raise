// backend/src/models/Track.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Track = sequelize.define('Track', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING(200), allowNull: false },
  name_ar: { type: DataTypes.STRING(200), allowNull: true },
  description: { type: DataTypes.TEXT, allowNull: true },
  color: { type: DataTypes.STRING(20), allowNull: true },
}, { tableName: 'tracks' });

module.exports = Track;
