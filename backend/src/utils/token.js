// backend/src/utils/token.js
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const generateAccessToken = (payload) =>
  jwt.sign(payload, process.env.JWT_ACCESS_SECRET, { expiresIn: process.env.JWT_ACCESS_EXPIRES || '15m' });

const generateRefreshToken = (payload) =>
  jwt.sign(payload, process.env.JWT_REFRESH_SECRET, { expiresIn: process.env.JWT_REFRESH_EXPIRES || '7d' });

const generateAdminToken = (payload) =>
  jwt.sign(payload, process.env.ADMIN_JWT_SECRET, { expiresIn: process.env.ADMIN_JWT_EXPIRES || '2h' });

const verifyAccessToken = (token) => jwt.verify(token, process.env.JWT_ACCESS_SECRET);
const verifyRefreshToken = (token) => jwt.verify(token, process.env.JWT_REFRESH_SECRET);
const verifyAdminToken = (token) => jwt.verify(token, process.env.ADMIN_JWT_SECRET);

const generateTokens = (user) => ({
  accessToken: generateAccessToken({ id: user.id, uuid: user.uuid, email: user.email, role: user.role, type: 'user' }),
  refreshToken: generateRefreshToken({ id: user.id, uuid: user.uuid, type: 'user' }),
});

const generateRandomToken = () => crypto.randomBytes(32).toString('hex');
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

module.exports = {
  generateAccessToken, generateRefreshToken, generateAdminToken,
  verifyAccessToken, verifyRefreshToken, verifyAdminToken,
  generateTokens, generateRandomToken, hashToken,
};
