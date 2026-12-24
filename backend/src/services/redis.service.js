// backend/src/services/redis.service.js
// Redis service wrapper — provides get/set/del/flush helpers
// used throughout the app for caching and session management.
// All operations fail gracefully if Redis is unavailable.

const { getRedis } = require('../config/redis');
const logger = require('../utils/logger');

/**
 * Get a cached value by key.
 * @returns {Promise<string|null>}
 */
const get = async (key) => {
  try {
    return await getRedis().get(key);
  } catch (err) {
    logger.warn(`Redis get failed for key "${key}": ${err.message}`);
    return null;
  }
};

/**
 * Set a value with an optional TTL in seconds.
 * @returns {Promise<boolean>}
 */
const set = async (key, value, ttlSeconds = null) => {
  try {
    const redis = getRedis();
    if (ttlSeconds) {
      await redis.setEx(key, ttlSeconds, typeof value === 'string' ? value : JSON.stringify(value));
    } else {
      await redis.set(key, typeof value === 'string' ? value : JSON.stringify(value));
    }
    return true;
  } catch (err) {
    logger.warn(`Redis set failed for key "${key}": ${err.message}`);
    return false;
  }
};

/**
 * Delete one or more keys.
 * @returns {Promise<number>} number of keys deleted
 */
const del = async (...keys) => {
  try {
    return await getRedis().del(keys);
  } catch (err) {
    logger.warn(`Redis del failed for keys "${keys.join(', ')}": ${err.message}`);
    return 0;
  }
};

/**
 * Delete all keys matching a pattern (e.g. "cache:*").
 * @returns {Promise<number>} number of keys deleted
 */
const flush = async (pattern) => {
  try {
    const redis = getRedis();
    const keys = await redis.keys(pattern);
    if (keys.length === 0) return 0;
    return await redis.del(keys);
  } catch (err) {
    logger.warn(`Redis flush failed for pattern "${pattern}": ${err.message}`);
    return 0;
  }
};

/**
 * Check if Redis is reachable.
 * @returns {Promise<boolean>}
 */
const ping = async () => {
  try {
    const result = await getRedis().ping();
    return result === 'PONG';
  } catch {
    return false;
  }
};

module.exports = { get, set, del, flush, ping };
