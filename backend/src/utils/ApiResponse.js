// backend/src/utils/ApiResponse.js
class ApiResponse {
  constructor(statusCode, data, message = 'Success', meta = null) {
    this.statusCode = statusCode;
    this.success = statusCode < 400;
    this.message = message;
    this.data = data;
    if (meta) this.meta = meta;
  }

  static success(res, data, message = 'Success', statusCode = 200, meta = null) {
    // Several controllers pass meta as the 4th argument; accept both forms.
    if (statusCode && typeof statusCode === 'object') { meta = statusCode; statusCode = 200; }
    return res.status(statusCode).json(new ApiResponse(statusCode, data, message, meta));
  }

  static created(res, data, message = 'Created successfully') {
    return res.status(201).json(new ApiResponse(201, data, message));
  }

  static paginated(res, data, total, page, limit) {
    const totalPages = Math.ceil(total / limit);
    const meta = { total, page, limit, totalPages, hasNext: page < totalPages, hasPrev: page > 1 };
    return res.status(200).json(new ApiResponse(200, data, 'Success', meta));
  }
}

module.exports = ApiResponse;
