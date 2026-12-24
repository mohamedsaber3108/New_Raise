// backend/tests/setup.js
require('dotenv').config({ path: '.env.example' });
process.env.NODE_ENV = 'test';
process.env.JWT_ACCESS_SECRET = 'test_access_secret_min_32_chars_here';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret_min_32_chars_here';
process.env.ADMIN_JWT_SECRET = 'test_admin_secret_min_32_chars_here';
process.env.BCRYPT_ROUNDS = '4'; // faster for tests
process.env.FRONTEND_URL = 'http://localhost:5173';
process.env.AUTH_RATE_LIMIT_MAX = '1000';
process.env.RATE_LIMIT_MAX = '10000';
process.env.FORM_RATE_LIMIT_MAX = '1000';
