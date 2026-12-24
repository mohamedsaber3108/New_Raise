// backend/src/config/database.js
const { Sequelize } = require('sequelize');
const logger = require('../utils/logger');

const isTest = process.env.NODE_ENV === 'test';

const sequelize = new Sequelize(
  isTest ? process.env.TEST_DB_NAME : process.env.DB_NAME,
  isTest ? process.env.TEST_DB_USER : process.env.DB_USER,
  isTest ? process.env.TEST_DB_PASSWORD : process.env.DB_PASSWORD,
  {
    host: isTest ? process.env.TEST_DB_HOST : process.env.DB_HOST,
    port: isTest ? process.env.TEST_DB_PORT : process.env.DB_PORT,
    dialect: 'mysql',
    pool: { min: 2, max: 10, acquire: 30000, idle: 10000 },
    logging: process.env.NODE_ENV === 'development' ? (msg) => logger.debug(msg) : false,
    define: {
      charset: 'utf8mb4',
      collate: 'utf8mb4_unicode_ci',
      underscored: true,
      timestamps: true,
    },
    dialectOptions: {
      charset: 'utf8mb4',
      ...(process.env.NODE_ENV === 'production' && {
        ssl: { require: true, rejectUnauthorized: false },
      }),
    },
  }
);

const connectDB = async (retries = 5) => {
  for (let i = 0; i < retries; i++) {
    try {
      await sequelize.authenticate();
      logger.info('MySQL database connection established successfully.');
      return sequelize;
    } catch (err) {
      logger.error(`Database connection attempt ${i + 1}/${retries} failed: ${err.message}`);
      if (i < retries - 1) await new Promise((r) => setTimeout(r, 3000));
    }
  }
  throw new Error('Could not connect to MySQL after multiple attempts.');
};

module.exports = { sequelize, connectDB };
