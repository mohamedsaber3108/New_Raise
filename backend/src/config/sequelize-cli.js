// backend/src/config/sequelize-cli.js
require('dotenv').config({ path: require('path').join(__dirname, '..', '..', '.env') });
const isTest = process.env.NODE_ENV === 'test';

module.exports = {
  username: isTest ? process.env.TEST_DB_USER : process.env.DB_USER,
  password: isTest ? process.env.TEST_DB_PASSWORD : process.env.DB_PASSWORD,
  database: isTest ? process.env.TEST_DB_NAME : process.env.DB_NAME,
  host: isTest ? process.env.TEST_DB_HOST : process.env.DB_HOST,
  port: isTest ? process.env.TEST_DB_PORT : process.env.DB_PORT,
  dialect: 'mysql',
  dialectOptions: { charset: 'utf8mb4' },
  define: { charset: 'utf8mb4', collate: 'utf8mb4_unicode_ci', underscored: true, timestamps: true },
};
