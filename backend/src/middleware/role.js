// backend/src/middleware/role.js
const ApiError = require('../utils/ApiError');

const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) return next(ApiError.unauthorized());
  if (!roles.includes(req.user.role)) return next(ApiError.forbidden(`Requires one of roles: ${roles.join(', ')}`));
  next();
};

const requireAdminRole = (...roles) => (req, res, next) => {
  if (!req.admin) return next(ApiError.unauthorized());
  if (roles.length && !roles.includes(req.admin.role)) return next(ApiError.forbidden('Insufficient admin privileges'));
  next();
};

module.exports = { requireRole, requireAdminRole };
