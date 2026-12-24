// backend/src/middleware/validate.js
const ApiError = require('../utils/ApiError');

const validate = (schema, source = 'body') => (req, res, next) => {
  const { error, value } = schema.validate(req[source], { abortEarly: false, stripUnknown: true });
  if (error) {
    const errors = error.details.map((d) => ({ field: d.path.join('.'), message: d.message }));
    return next(ApiError.badRequest('Validation failed', errors));
  }
  req[source] = value;
  next();
};

module.exports = validate;
