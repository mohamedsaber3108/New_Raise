// backend/src/models/NewsPost.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const NewsPost = sequelize.define('NewsPost', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  title: { type: DataTypes.STRING(500), allowNull: false },
  title_ar: { type: DataTypes.STRING(500), allowNull: true },
  slug: { type: DataTypes.STRING(500), allowNull: false, unique: true },
  excerpt: { type: DataTypes.TEXT, allowNull: true },
  content: { type: DataTypes.TEXT('long'), allowNull: true },
  content_ar: { type: DataTypes.TEXT('long'), allowNull: true },
  cover_image_url: { type: DataTypes.TEXT, allowNull: true },
  published: { type: DataTypes.BOOLEAN, defaultValue: false },
  published_at: { type: DataTypes.DATE, allowNull: true },
  author_id: { type: DataTypes.INTEGER, allowNull: true },
}, { tableName: 'news_posts', indexes: [{ fields: ['slug'] }, { fields: ['published'] }] });

module.exports = NewsPost;
