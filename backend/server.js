// backend/server.js
require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const http = require('http');
const { Server } = require('socket.io');
const app = require('./src/app');
const { connectDB } = require('./src/config/database');
const { connectRedis } = require('./src/config/redis');
const logger = require('./src/utils/logger');

const PORT = process.env.PORT || 3000;

const server = http.createServer(app);

// ===== Socket.io =====
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173').split(',').map(o => o.trim());
const io = new Server(server, {
  cors: { origin: allowedOrigins, credentials: true },
  transports: ['websocket', 'polling'],
});

const { verifyAccessToken } = require('./src/utils/token');

io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) return next(new Error('Authentication required'));
  try {
    const decoded = verifyAccessToken(token);
    socket.user = decoded;
    next();
  } catch {
    next(new Error('Invalid token'));
  }
});

io.on('connection', (socket) => {
  logger.info(`Socket connected: ${socket.user?.id}`);
  socket.join(`user:${socket.user.id}`);

  socket.on('disconnect', () => {
    logger.debug(`Socket disconnected: ${socket.user?.id}`);
  });
});

// Make io accessible globally for notifications
app.set('io', io);

// ===== Graceful Shutdown =====
const shutdown = async (signal) => {
  logger.info(`${signal} received. Shutting down gracefully...`);
  server.close(async () => {
    logger.info('HTTP server closed');
    try {
      const { sequelize } = require('./src/config/database');
      await sequelize.close();
      logger.info('Database connection closed');
    } catch {}
    process.exit(0);
  });
  setTimeout(() => { logger.error('Forced shutdown after timeout'); process.exit(1); }, 10000);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('uncaughtException', (err) => { logger.error('Uncaught Exception:', err); process.exit(1); });
process.on('unhandledRejection', (reason) => { logger.error('Unhandled Rejection:', reason); });

// ===== Startup =====
const start = async () => {
  try {
    await connectDB();
    await connectRedis();
    logger.info('All connections established');

    // Initialize job queues
    require('./src/jobs/queue');

    server.listen(PORT, process.env.BIND_HOST || '127.0.0.1', () => {
      logger.info(`RAISE API running on port ${PORT} [${process.env.NODE_ENV}]`);
      logger.info(`Swagger docs: http://localhost:${PORT}/api/docs`);
    });
  } catch (err) {
    logger.error('Startup failed:', err);
    process.exit(1);
  }
};

start();
