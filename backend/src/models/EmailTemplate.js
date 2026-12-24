// backend/src/models/EmailTemplate.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const EmailTemplate = sequelize.define('EmailTemplate', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(200), allowNull: false, unique: true },
  subject: { type: DataTypes.STRING(500), allowNull: false },
  html_body: { type: DataTypes.TEXT('long'), allowNull: false },
  variables: { type: DataTypes.JSON, defaultValue: [] },
  updated_by: { type: DataTypes.INTEGER, allowNull: true },
}, { tableName: 'email_templates', createdAt: false });
module.exports = EmailTemplate;
