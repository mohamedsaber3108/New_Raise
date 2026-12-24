// backend/src/models/OAuthAccount.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const OAuthAccount = sequelize.define('OAuthAccount', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  provider: { type: DataTypes.ENUM('google', 'github', 'facebook', 'linkedin'), allowNull: false },
  provider_id: { type: DataTypes.STRING(255), allowNull: false },
  access_token: { type: DataTypes.TEXT, allowNull: true },
  refresh_token: { type: DataTypes.TEXT, allowNull: true },
}, { tableName: 'oauth_accounts', updatedAt: false });

module.exports = OAuthAccount;
