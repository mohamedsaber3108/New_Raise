// backend/src/models/ContentPage.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const ContentPage = sequelize.define('ContentPage', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  slug: { type: DataTypes.STRING(300), allowNull: false, unique: true },
  title: { type: DataTypes.STRING(500), allowNull: false },
  title_ar: { type: DataTypes.STRING(500), allowNull: true },
  content: { type: DataTypes.JSON, allowNull: true },
  content_ar: { type: DataTypes.JSON, allowNull: true },
  published: { type: DataTypes.BOOLEAN, defaultValue: true },
}, { tableName: 'content_pages' });
module.exports = ContentPage;
