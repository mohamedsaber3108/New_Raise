// backend/src/app.js
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const responseTime = require('response-time');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const xssClean = require('xss-clean');
const swaggerUi = require('swagger-ui-express');
const passport = require('./config/passport');
const swaggerSpec = require('./config/swagger');
const { globalLimiter } = require('./middleware/rateLimiter');
const { errorHandler, notFound } = require('./middleware/errorHandler');
const logger = require('./utils/logger');

const app = express();

// Behind Nginx: use the visitor's IP, otherwise every visitor shares one rate limit.
app.set('trust proxy', 1);

// ===== Security Headers =====
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      scriptSrc: ["'self'"],
    },
  },
  crossOriginEmbedderPolicy: false,
}));

// ===== CORS =====
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173').split(',').map(o => o.trim());
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error(`CORS blocked: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}));

// ===== Middleware =====
app.use(compression());
app.use(responseTime());
// Stripe webhook needs raw body — capture before express.json parses it
app.use((req, res, next) => {
  if (req.originalUrl === '/api/v1/stripe/webhook') {
    let data = '';
    req.setEncoding('utf8');
    req.on('data', (chunk) => { data += chunk; });
    req.on('end', () => { req.rawBody = data; next(); });
  } else {
    next();
  }
});
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));
app.use(cookieParser());
app.use(mongoSanitize());
app.use(xssClean());
app.use(passport.initialize());

// ===== Logging =====
app.use(morgan('combined', {
  stream: { write: (msg) => logger.http(msg.trim()) },
  skip: (req) => req.path === '/health' || req.path === '/api/v1/health',
}));

// ===== Rate Limiting =====
app.use(globalLimiter);

// ===== Health Checks =====
app.get('/health', async (req, res) => {
  try {
    const { sequelize } = require('./config/database');
    const { getRedis } = require('./config/redis');
    await sequelize.authenticate();
    await getRedis().ping();
    res.json({ status: 'healthy', db: 'connected', redis: 'connected', timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(503).json({ status: 'unhealthy', error: err.message });
  }
});

app.get('/api/v1/health', async (req, res) => {
  res.json({ status: 'ok', version: 'v1', timestamp: new Date().toISOString() });
});

// ===== Swagger Docs =====
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customSiteTitle: `${require('./config/brand').name} API`,
  customCss: '.swagger-ui .topbar { background-color: #F69443; }',
}));

// ===== API Routes =====
app.use('/api/v1', require('./routes/v1'));

// ===== 404 & Error Handler =====
app.use(notFound);
app.use(errorHandler);

module.exports = app;
