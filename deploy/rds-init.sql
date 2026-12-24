-- deploy/rds-init.sql
-- Run once on your RDS MySQL 8 instance

CREATE DATABASE IF NOT EXISTS `raise_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'raise_user'@'%'
  IDENTIFIED BY 'YOUR_STRONG_DB_PASSWORD_HERE';

GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, DROP
  ON `raise_db`.* TO 'raise_user'@'%';

FLUSH PRIVILEGES;

USE raise_db;

-- Sequelize migrations will create all tables.
-- Run: npm run db:migrate && npm run db:seed
-- after setting up your .env file on the server.
