// backend/src/models/Media.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const Media = sequelize.define('Media', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  file_name: { type: DataTypes.STRING(300), allowNull: false },
  original_name: { type: DataTypes.STRING(300), allowNull: true },
  file_url: { type: DataTypes.TEXT, allowNull: false },
  s3_key: { type: DataTypes.TEXT, allowNull: false },
  file_type: { type: DataTypes.STRING(100), allowNull: true },
  file_size: { type: DataTypes.INTEGER, allowNull: true },
  uploaded_by: { type: DataTypes.INTEGER, allowNull: true },
}, { tableName: 'media', updatedAt: false });
module.exports = Media;
