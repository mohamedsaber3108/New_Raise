// backend/src/config/passport.js
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const GitHubStrategy = require('passport-github2').Strategy;
const FacebookStrategy = require('passport-facebook').Strategy;
const { User, OAuthAccount } = require('../models');
const { generateTokens } = require('../utils/token');

const handleOAuthProfile = async (provider, profile, done) => {
  try {
    const email = profile.emails?.[0]?.value;
    const providerId = profile.id;

    // Check if OAuth account already linked
    let oauthAccount = await OAuthAccount.findOne({ where: { provider, provider_id: providerId } });
    if (oauthAccount) {
      const user = await User.findByPk(oauthAccount.user_id);
      if (!user || user.is_deleted) return done(null, false, { message: 'Account not found or deleted.' });
      await user.update({ last_login: new Date() });
      return done(null, user);
    }

    // Check if user exists by email
    let user = email ? await User.findOne({ where: { email, is_deleted: false } }) : null;

    if (!user) {
      // Create new user
      const nameParts = (profile.displayName || '').split(' ');
      user = await User.create({
        first_name: nameParts[0] || provider,
        last_name: nameParts.slice(1).join(' ') || '',
        email: email || `${provider}_${providerId}@oauth.raise`,
        password_hash: null,
        avatar_url: profile.photos?.[0]?.value || null,
        role: 'attendee',
        status: 'active',
        email_verified: true,
        provider,
        provider_id: providerId,
      });
    }

    await OAuthAccount.create({
      user_id: user.id,
      provider,
      provider_id: providerId,
      access_token: null,
      refresh_token: null,
    });

    await user.update({ last_login: new Date() });
    return done(null, user);
  } catch (err) {
    return done(err);
  }
};

// A provider is only registered when its keys exist. Without this guard the whole
// API refuses to start if a single login provider is not configured.
const on = (key) => process.env[key] && !process.env[key].startsWith('your_');

if (on('GOOGLE_CLIENT_ID')) passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: `${process.env.APP_URL}/api/v1/auth/google/callback`,
}, (accessToken, refreshToken, profile, done) => handleOAuthProfile('google', profile, done)));

if (on('GITHUB_CLIENT_ID')) passport.use(new GitHubStrategy({
  clientID: process.env.GITHUB_CLIENT_ID,
  clientSecret: process.env.GITHUB_CLIENT_SECRET,
  callbackURL: `${process.env.APP_URL}/api/v1/auth/github/callback`,
  scope: ['user:email'],
}, (accessToken, refreshToken, profile, done) => handleOAuthProfile('github', profile, done)));

if (on('FACEBOOK_APP_ID')) passport.use(new FacebookStrategy({
  clientID: process.env.FACEBOOK_APP_ID,
  clientSecret: process.env.FACEBOOK_APP_SECRET,
  callbackURL: `${process.env.APP_URL}/api/v1/auth/facebook/callback`,
  profileFields: ['id', 'emails', 'name', 'photos'],
}, (accessToken, refreshToken, profile, done) => handleOAuthProfile('facebook', profile, done)));

passport.enabledProviders = [
  on('GOOGLE_CLIENT_ID') && 'google', on('GITHUB_CLIENT_ID') && 'github', on('FACEBOOK_APP_ID') && 'facebook',
].filter(Boolean);

module.exports = passport;
