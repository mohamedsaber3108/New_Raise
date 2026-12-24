// backend/src/services/auth.service.js
// Auth service — centralises business logic for authentication flows
// so controllers stay thin. Controllers call these functions;
// the service owns all DB lookups, token generation, and queue calls.

const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');
const { User, Session, PasswordReset, EmailVerification } = require('../models');
const { generateTokens, generateRandomToken, hashToken } = require('../utils/token');
const { emailQueue } = require('../jobs/queue');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS) || 12;

/**
 * Register a new user and queue a verification email.
 */
const registerUser = async ({ first_name, last_name, email, password }) => {
  const existing = await User.findOne({ where: { email } });
  if (existing) throw ApiError.conflict('Email already registered');

  const password_hash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const user = await User.create({ first_name, last_name, email, password_hash, uuid: uuidv4() });

  // Create verification token
  const rawToken = generateRandomToken();
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await EmailVerification.create({ user_id: user.id, token_hash: hashToken(rawToken), expires_at: expires });

  const verifyUrl = `${process.env.FRONTEND_URL}/verify-email?token=${rawToken}`;
  await emailQueue.add({ type: 'welcome', to: email, data: { firstName: first_name, verifyUrl } });

  logger.info(`New user registered: ${email}`);
  return user;
};

/**
 * Validate credentials and create a session. Returns tokens.
 */
const loginUser = async ({ email, password, rememberMe = false, ip, userAgent }) => {
  const user = await User.findOne({ where: { email, is_deleted: false } });
  if (!user || !user.password_hash) throw ApiError.unauthorized('Invalid credentials');
  if (user.status === 'banned') throw ApiError.forbidden('Account is banned');

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) throw ApiError.unauthorized('Invalid credentials');

  const { accessToken, refreshToken } = generateTokens(user);
  const expiresAt = new Date(Date.now() + (rememberMe ? 7 : 1) * 24 * 60 * 60 * 1000);

  await Session.create({
    user_id: user.id,
    token_hash: hashToken(accessToken),
    refresh_token_hash: hashToken(refreshToken),
    expires_at: expiresAt,
    ip_address: ip,
    user_agent: userAgent,
  });

  await user.update({ last_login: new Date() });
  return { user, accessToken, refreshToken };
};

/**
 * Initiate password reset: create token and queue email.
 */
const forgotPassword = async (email) => {
  const user = await User.findOne({ where: { email, is_deleted: false } });
  // Always return success — don't leak whether email exists
  if (!user) return;

  const rawToken = generateRandomToken();
  const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
  await PasswordReset.create({ user_id: user.id, token_hash: hashToken(rawToken), expires_at: expires });

  const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${rawToken}`;
  await emailQueue.add({ type: 'resetPassword', to: email, data: { firstName: user.first_name, resetUrl } });
};

/**
 * Reset password using a valid token.
 */
const resetPassword = async (rawToken, newPassword) => {
  const tokenHash = hashToken(rawToken);
  const reset = await PasswordReset.findOne({
    where: { token_hash: tokenHash, used: false },
  });
  if (!reset || reset.expires_at < new Date()) throw ApiError.badRequest('Invalid or expired token');

  const password_hash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  await User.update({ password_hash }, { where: { id: reset.user_id } });
  await reset.update({ used: true });
  await Session.update({ is_revoked: true }, { where: { user_id: reset.user_id } });
};

module.exports = { registerUser, loginUser, forgotPassword, resetPassword };
