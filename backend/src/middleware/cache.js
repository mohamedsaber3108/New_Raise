// backend/src/middleware/cache.js
const { getRedis } = require('../config/redis');
const logger = require('../utils/logger');

const PREFIX = `${process.env.REDIS_PREFIX || 'raisee'}:cache:`;

const cache = (ttlSeconds = 300) => async (req, res, next) => {
  if (req.method !== 'GET') return next();

  try {
    const key = `${PREFIX}${req.originalUrl}`;
    const redis = getRedis();
    const cached = await redis.get(key);

    if (cached) {
      return res.status(200).json(JSON.parse(cached));
    }

    const originalJson = res.json.bind(res);
    res.json = async (data) => {
      try {
        if (res.statusCode < 400) await redis.setEx(key, ttlSeconds, JSON.stringify(data));
      } catch (err) {
        logger.warn(`Cache set failed: ${err.message}`);
      }
      return originalJson(data);
    };
    next();
  } catch (err) {
    logger.warn(`Cache middleware error: ${err.message}`);
    next();
  }
};

const clearCache = async (pattern) => {
  try {
    const redis = getRedis();
    const keys = await redis.keys(`${PREFIX}${pattern}*`);
    if (keys.length > 0) await redis.del(keys);
  } catch (err) {
    logger.warn(`Cache clear failed: ${err.message}`);
  }
};

module.exports = { cache, clearCache };
