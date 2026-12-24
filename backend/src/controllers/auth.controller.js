// backend/src/controllers/auth.controller.js
const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');
const { User, Session, PasswordReset, EmailVerification, OAuthAccount } = require('../models');
const { generateTokens, generateRefreshToken, verifyRefreshToken, generateRandomToken, hashToken, generateAccessToken } = require('../utils/token');
const { sendEmail, templates } = require('../services/email.service');
const { emailQueue } = require('../jobs/queue');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const logger = require('../utils/logger');

const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS) || 12;

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Register new user
 *     tags: [Auth]
 *     security: []
 */
const register = async (req, res, next) => {
  try {
    const { first_name, last_name, email, password } = req.body;

    const existing = await User.findOne({ where: { email } });
    if (existing) throw ApiError.conflict('Email already registered');

    const password_hash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const user = await User.create({ first_name, last_name, email, password_hash, uuid: uuidv4() });

    // Create email verification token
    const rawToken = generateRandomToken();
    const tokenHash = hashToken(rawToken);
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await EmailVerification.create({ user_id: user.id, token_hash: tokenHash, expires_at: expires });

    const verifyUrl = `${process.env.FRONTEND_URL}/verify-email?token=${rawToken}`;

    await emailQueue.add({ type: 'welcome', to: email, data: { firstName: first_name, verifyUrl } });

    return ApiResponse.created(res, { id: user.uuid, email: user.email }, 'Registration successful. Please verify your email.');
  } catch (err) {
    next(err);
  }
};

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Login with email and password
 *     tags: [Auth]
 *     security: []
 */
const login = async (req, res, next) => {
  try {
    const { email, password, remember_me = false } = req.body;

    const user = await User.findOne({ where: { email, is_deleted: false } });
    if (!user || !user.password_hash) throw ApiError.unauthorized('Invalid credentials');
    if (user.status === 'banned') throw ApiError.forbidden('Account is banned');

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) throw ApiError.unauthorized('Invalid credentials');

    const { accessToken, refreshToken } = generateTokens(user);

    const expiresAt = new Date(Date.now() + (remember_me ? 7 : 1) * 24 * 60 * 60 * 1000);
    await Session.create({
      user_id: user.id,
      token_hash: hashToken(accessToken),
      refresh_token_hash: hashToken(refreshToken),
      expires_at: expiresAt,
      ip_address: req.ip,
      user_agent: req.headers['user-agent'],
    });

    await user.update({ last_login: new Date() });

    res.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return ApiResponse.success(res, {
      accessToken,
      user: { id: user.uuid, email: user.email, firstName: user.first_name, lastName: user.last_name,
        role: user.role, emailVerified: user.email_verified, avatarUrl: user.avatar_url },
    }, 'Login successful');
  } catch (err) {
    next(err);
  }
};

const logout = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      await Session.update({ is_revoked: true }, { where: { token_hash: hashToken(token) } });
    }
    res.clearCookie('refresh_token');
    return ApiResponse.success(res, null, 'Logged out successfully');
  } catch (err) {
    next(err);
  }
};

const refreshToken = async (req, res, next) => {
  try {
    const token = req.cookies?.refresh_token || req.body?.refresh_token;
    if (!token) throw ApiError.unauthorized('No refresh token provided');

    const decoded = verifyRefreshToken(token);
    const session = await Session.findOne({ where: { refresh_token_hash: hashToken(token), is_revoked: false } });
    if (!session || session.expires_at < new Date()) throw ApiError.unauthorized('Invalid or expired refresh token');

    const user = await User.findOne({ where: { id: decoded.id, is_deleted: false } });
    if (!user) throw ApiError.unauthorized('User not found');

    const { accessToken, refreshToken: newRefreshToken } = generateTokens(user);

    // Rotate refresh token
    await session.update({
      token_hash: hashToken(accessToken),
      refresh_token_hash: hashToken(newRefreshToken),
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    res.cookie('refresh_token', newRefreshToken, {
      httpOnly: true, secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict', maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return ApiResponse.success(res, { accessToken }, 'Token refreshed');
  } catch (err) {
    next(err);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ where: { email, is_deleted: false } });

    // Always return success (don't reveal if email exists)
    if (user) {
      await PasswordReset.update({ used: true }, { where: { email } });
      const rawToken = generateRandomToken();
      await PasswordReset.create({
        email,
        token_hash: hashToken(rawToken),
        expires_at: new Date(Date.now() + 60 * 60 * 1000),
      });
      const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${rawToken}`;
      await emailQueue.add({ type: 'resetPassword', to: email, data: { firstName: user.first_name, resetUrl } });
    }

    return ApiResponse.success(res, null, 'If this email is registered, you will receive a reset link.');
  } catch (err) {
    next(err);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;
    const tokenHash = hashToken(token);

    const reset = await PasswordReset.findOne({ where: { token_hash: tokenHash, used: false } });
    if (!reset || reset.expires_at < new Date()) throw ApiError.badRequest('Invalid or expired reset token');

    const user = await User.findOne({ where: { email: reset.email, is_deleted: false } });
    if (!user) throw ApiError.notFound('User not found');

    const password_hash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    await user.update({ password_hash });
    await reset.update({ used: true });

    // Revoke all sessions
    await Session.update({ is_revoked: true }, { where: { user_id: user.id } });

    return ApiResponse.success(res, null, 'Password reset successfully');
  } catch (err) {
    next(err);
  }
};

const verifyEmail = async (req, res, next) => {
  try {
    const { token } = req.params;
    const tokenHash = hashToken(token);

    const verification = await EmailVerification.findOne({ where: { token_hash: tokenHash, used: false } });
    if (!verification || verification.expires_at < new Date()) throw ApiError.badRequest('Invalid or expired verification token');

    await User.update({ email_verified: true }, { where: { id: verification.user_id } });
    await verification.update({ used: true });

    return ApiResponse.success(res, null, 'Email verified successfully');
  } catch (err) {
    next(err);
  }
};

const resendVerification = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ where: { email, is_deleted: false } });
    if (!user) return ApiResponse.success(res, null, 'If registered, verification email will be sent.');
    if (user.email_verified) throw ApiError.badRequest('Email already verified');

    await EmailVerification.update({ used: true }, { where: { user_id: user.id } });
    const rawToken = generateRandomToken();
    await EmailVerification.create({ user_id: user.id, token_hash: hashToken(rawToken), expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000) });
    const verifyUrl = `${process.env.FRONTEND_URL}/verify-email?token=${rawToken}`;
    await emailQueue.add({ type: 'verify', to: email, data: { verifyUrl } });

    return ApiResponse.success(res, null, 'Verification email sent.');
  } catch (err) {
    next(err);
  }
};

const oauthCallback = (provider) => async (req, res, next) => {
  try {
    const user = req.user;
    const { accessToken, refreshToken: rToken } = generateTokens(user);

    await Session.create({
      user_id: user.id,
      token_hash: hashToken(accessToken),
      refresh_token_hash: hashToken(rToken),
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      ip_address: req.ip,
      user_agent: req.headers['user-agent'],
    });

    res.cookie('refresh_token', rToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 7 * 24 * 60 * 60 * 1000 });
    res.redirect(`${process.env.FRONTEND_URL}/auth/callback?token=${accessToken}`);
  } catch (err) {
    res.redirect(`${process.env.FRONTEND_URL}/auth?error=oauth_failed`);
  }
};

module.exports = { register, login, logout, refreshToken, forgotPassword, resetPassword, verifyEmail, resendVerification, oauthCallback };
