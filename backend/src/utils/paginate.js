// backend/src/utils/paginate.js
const getPagination = (query) => {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit) || 20));
  const offset = (page - 1) * limit;
  return { page, limit, offset };
};

const getSorting = (query, allowedFields = ['created_at'], defaultField = 'created_at') => {
  const field = allowedFields.includes(query.sortBy) ? query.sortBy : defaultField;
  const order = query.order === 'asc' ? 'ASC' : 'DESC';
  return [[field, order]];
};

module.exports = { getPagination, getSorting };
