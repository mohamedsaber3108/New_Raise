// backend/src/models/Speaker.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Speaker = sequelize.define('Speaker', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  user_id: { type: DataTypes.INTEGER, allowNull: true },
  name: { type: DataTypes.STRING(200), allowNull: false },
  role_title: { type: DataTypes.STRING(200), allowNull: true },
  company: { type: DataTypes.STRING(200), allowNull: true },
  bio: { type: DataTypes.TEXT, allowNull: true },
  photo_url: { type: DataTypes.TEXT, allowNull: true },
  category: { type: DataTypes.STRING(100), allowNull: true },
  linkedin_url: { type: DataTypes.TEXT, allowNull: true },
  twitter_url: { type: DataTypes.TEXT, allowNull: true },
  featured: { type: DataTypes.BOOLEAN, defaultValue: false },
  status: { type: DataTypes.ENUM('active', 'inactive', 'pending'), defaultValue: 'active' },
}, { tableName: 'speakers', indexes: [{ fields: ['featured'] }, { fields: ['status'] }] });

module.exports = Speaker;
