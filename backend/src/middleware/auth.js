// backend/src/middleware/auth.js
const { verifyAccessToken, verifyAdminToken } = require('../utils/token');
const ApiError = require('../utils/ApiError');
const { User, Admin } = require('../models');

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) throw ApiError.unauthorized('No token provided');

    const token = authHeader.split(' ')[1];
    const decoded = verifyAccessToken(token);

    const user = await User.findOne({ where: { id: decoded.id, is_deleted: false } });
    if (!user) throw ApiError.unauthorized('User not found');
    if (user.status === 'banned') throw ApiError.forbidden('Account has been banned');
    if (user.status === 'inactive') throw ApiError.forbidden('Account is inactive');

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError') return next(ApiError.unauthorized('Invalid token'));
    if (err.name === 'TokenExpiredError') return next(ApiError.unauthorized('Token expired'));
    next(err);
  }
};

const authenticateAdmin = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) throw ApiError.unauthorized('No token provided');

    const token = authHeader.split(' ')[1];
    const decoded = verifyAdminToken(token);

    const admin = await Admin.findOne({ where: { id: decoded.id, is_active: true } });
    if (!admin) throw ApiError.unauthorized('Admin not found');

    req.admin = admin;
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError') return next(ApiError.unauthorized('Invalid admin token'));
    if (err.name === 'TokenExpiredError') return next(ApiError.unauthorized('Admin token expired'));
    next(err);
  }
};

const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = verifyAccessToken(token);
      const user = await User.findOne({ where: { id: decoded.id, is_deleted: false } });
      if (user) req.user = user;
    }
    next();
  } catch {
    next(); // silently continue without user
  }
};

module.exports = { authenticate, authenticateAdmin, optionalAuth };
