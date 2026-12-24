// backend/src/config/redis.js
const { createClient } = require('redis');
const logger = require('../utils/logger');

let client = null;

const connectRedis = async () => {
  client = createClient({
    socket: { host: process.env.REDIS_HOST || '127.0.0.1', port: parseInt(process.env.REDIS_PORT) || 6379 },
    database: parseInt(process.env.REDIS_DB) || 0,
    ...(process.env.REDIS_PASSWORD && { password: process.env.REDIS_PASSWORD }),
  });

  client.on('error', (err) => logger.error(`Redis error: ${err.message}`));
  client.on('connect', () => logger.info('Redis connected'));
  client.on('reconnecting', () => logger.warn('Redis reconnecting...'));

  await client.connect();
  return client;
};

const getRedis = () => {
  if (!client) throw new Error('Redis not initialized. Call connectRedis() first.');
  return client;
};

module.exports = { connectRedis, getRedis };
