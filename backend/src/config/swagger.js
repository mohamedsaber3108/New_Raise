// backend/src/config/swagger.js
const swaggerJsdoc = require('swagger-jsdoc');
const brand = require('./brand');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: `${brand.name} API`,
      version: '1.0.0',
      description: `API for the ${brand.name} website and admin panel`,
      contact: { name: brand.name, email: brand.email },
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
