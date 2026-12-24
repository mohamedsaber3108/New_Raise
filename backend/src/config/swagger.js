// backend/src/config/swagger.js
const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'RAISE Experience Hub API',
      version: '1.0.0',
      description: 'Production API for RAISE Experience Hub — Startup & Investor Conference Platform',
      contact: { name: 'RAISE Team', email: 'api@raise.com' },
    },
    servers: [
      { url: `${process.env.APP_URL}/api/v1`, description: 'Production' },
      { url: `http://localhost:${process.env.PORT || 3000}/api/v1`, description: 'Development' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
      schemas: {
        ApiResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: { type: 'object' },
            message: { type: 'string' },
            meta: { type: 'object' },
            errors: { type: 'array', items: { type: 'object' } },
          },
        },
        PaginationMeta: {
          type: 'object',
          properties: {
            total: { type: 'integer' },
            page: { type: 'integer' },
            limit: { type: 'integer' },
            totalPages: { type: 'integer' },
            hasNext: { type: 'boolean' },
            hasPrev: { type: 'boolean' },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./src/routes/**/*.js', './src/controllers/**/*.js'],
};

module.exports = swaggerJsdoc(options);
