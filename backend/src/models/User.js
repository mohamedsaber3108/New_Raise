// backend/src/models/User.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const User = sequelize.define('User', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  uuid: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, unique: true },
  first_name: { type: DataTypes.STRING(100), allowNull: false },
  last_name: { type: DataTypes.STRING(100), allowNull: false },
  email: { type: DataTypes.STRING(255), allowNull: false, unique: true },
  password_hash: { type: DataTypes.STRING(255), allowNull: true },
  avatar_url: { type: DataTypes.TEXT, allowNull: true },
  role: { type: DataTypes.ENUM('attendee', 'startup', 'investor', 'speaker', 'partner', 'moderator'), defaultValue: 'attendee' },
  status: { type: DataTypes.ENUM('active', 'inactive', 'banned', 'pending'), defaultValue: 'active' },
  email_verified: { type: DataTypes.BOOLEAN, defaultValue: false },
  provider: { type: DataTypes.STRING(50), allowNull: true },
  provider_id: { type: DataTypes.STRING(255), allowNull: true },
  is_deleted: { type: DataTypes.BOOLEAN, defaultValue: false },
  deleted_at: { type: DataTypes.DATE, allowNull: true },
  last_login: { type: DataTypes.DATE, allowNull: true },
  language: { type: DataTypes.ENUM('en', 'ar'), defaultValue: 'en' },
  phone: { type: DataTypes.STRING(50), allowNull: true },
  bio: { type: DataTypes.TEXT, allowNull: true },
  country: { type: DataTypes.STRING(100), allowNull: true },
}, {
  tableName: 'users',
  indexes: [
    { fields: ['email'] },
    { fields: ['uuid'] },
    { fields: ['role'] },
    { fields: ['status'] },
  ],
});

module.exports = User;
