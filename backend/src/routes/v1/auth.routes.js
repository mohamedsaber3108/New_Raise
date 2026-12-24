// backend/src/routes/v1/auth.routes.js
const express = require('express');
const router = express.Router();
const passport = require('passport');
const auth = require('../../controllers/auth.controller');
const validate = require('../../middleware/validate');
const { authLimiter } = require('../../middleware/rateLimiter');
const Joi = require('joi');

const registerSchema = Joi.object({
  first_name: Joi.string().min(1).max(100).required(),
  last_name: Joi.string().min(1).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).max(128).required(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
  remember_me: Joi.boolean().optional(),
});

const resetSchema = Joi.object({
  token: Joi.string().required(),
  password: Joi.string().min(8).max(128).required(),
});

router.post('/register', authLimiter, validate(registerSchema), auth.register);
router.post('/login', authLimiter, validate(loginSchema), auth.login);
router.post('/logout', auth.logout);
router.post('/refresh-token', auth.refreshToken);
router.post('/forgot-password', authLimiter, validate(Joi.object({ email: Joi.string().email().required() })), auth.forgotPassword);
router.post('/reset-password', validate(resetSchema), auth.resetPassword);
router.get('/verify-email/:token', auth.verifyEmail);
router.post('/resend-verification', authLimiter, validate(Joi.object({ email: Joi.string().email().required() })), auth.resendVerification);

// OAuth routes
router.get('/providers', (req, res) => res.json({ success: true, data: passport.enabledProviders }));
router.use(['/google', '/github', '/facebook'], (req, res, next) =>
  (passport.enabledProviders.includes(req.baseUrl.split('/').pop())
    ? next() : res.status(404).json({ success: false, message: 'This sign-in method is not available' })));
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'], session: false }));
router.get('/google/callback', passport.authenticate('google', { failureRedirect: '/auth?error=failed', session: false }), auth.oauthCallback('google'));

router.get('/github', passport.authenticate('github', { scope: ['user:email'], session: false }));
router.get('/github/callback', passport.authenticate('github', { failureRedirect: '/auth?error=failed', session: false }), auth.oauthCallback('github'));

router.get('/facebook', passport.authenticate('facebook', { scope: ['email'], session: false }));
router.get('/facebook/callback', passport.authenticate('facebook', { failureRedirect: '/auth?error=failed', session: false }), auth.oauthCallback('facebook'));

module.exports = router;
