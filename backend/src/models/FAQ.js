// backend/src/models/FAQ.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const FAQ = sequelize.define('FAQ', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  question: { type: DataTypes.TEXT, allowNull: false },
  question_ar: { type: DataTypes.TEXT, allowNull: true },
  answer: { type: DataTypes.TEXT, allowNull: false },
  answer_ar: { type: DataTypes.TEXT, allowNull: true },
  category: { type: DataTypes.STRING(100), allowNull: true },
  sort_order: { type: DataTypes.INTEGER, defaultValue: 0 },
  published: { type: DataTypes.BOOLEAN, defaultValue: true },
}, { tableName: 'faqs' });

module.exports = FAQ;
