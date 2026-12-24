// backend/src/models/Company.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Company = sequelize.define('Company', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  user_id: { type: DataTypes.INTEGER, allowNull: true },
  name: { type: DataTypes.STRING(300), allowNull: false },
  type: { type: DataTypes.ENUM('startup', 'investor', 'partner', 'sponsor'), defaultValue: 'startup' },
  description: { type: DataTypes.TEXT, allowNull: true },
  logo_url: { type: DataTypes.TEXT, allowNull: true },
  website: { type: DataTypes.TEXT, allowNull: true },
  country: { type: DataTypes.STRING(100), allowNull: true },
  sector: { type: DataTypes.STRING(200), allowNull: true },
  stage: { type: DataTypes.STRING(100), allowNull: true },
  founded_year: { type: DataTypes.INTEGER, allowNull: true },
  team_size: { type: DataTypes.STRING(50), allowNull: true },
  traction: { type: DataTypes.TEXT, allowNull: true },
  pitch_deck_url: { type: DataTypes.TEXT, allowNull: true },
  // Investor-specific
  investment_thesis: { type: DataTypes.TEXT, allowNull: true },
  portfolio_count: { type: DataTypes.INTEGER, allowNull: true },
  ticket_size: { type: DataTypes.STRING(100), allowNull: true },
  geography: { type: DataTypes.STRING(200), allowNull: true },
  // Sponsor
  sponsor_tier: { type: DataTypes.ENUM('platinum', 'gold', 'silver', 'bronze', null), allowNull: true },
  booth_number: { type: DataTypes.STRING(20), allowNull: true },
  featured: { type: DataTypes.BOOLEAN, defaultValue: false },
  status: { type: DataTypes.ENUM('active', 'inactive', 'pending', 'approved', 'rejected'), defaultValue: 'pending' },
}, { tableName: 'companies', indexes: [{ fields: ['type'] }, { fields: ['status'] }, { fields: ['featured'] }] });

module.exports = Company;
