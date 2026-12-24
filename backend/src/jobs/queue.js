// backend/src/jobs/queue.js
const Bull = require('bull');
const logger = require('../utils/logger');

const redisConfig = {
  // Own key prefix, so another app on the same Redis can never pick up our jobs.
  prefix: process.env.REDIS_PREFIX || 'raisee',
  redis: {
    host: process.env.REDIS_HOST || '127.0.0.1',
    port: parseInt(process.env.REDIS_PORT) || 6379,
    db: parseInt(process.env.REDIS_DB) || 0,
    ...(process.env.REDIS_PASSWORD && { password: process.env.REDIS_PASSWORD }),
  },
};

const emailQueue = new Bull('email', redisConfig);
const cleanupQueue = new Bull('cleanup', redisConfig);
const reportQueue = new Bull('reports', redisConfig);

// Email job processor
emailQueue.process(async (job) => {
  const { sendEmail, templates } = require('../services/email.service');
  const { type, to, data } = job.data;
  const template = templates[type]?.(data);
  if (!template) throw new Error(`Unknown email template: ${type}`);
  await sendEmail({ to, ...template });
  logger.info(`Email job ${type} sent to ${to}`);
});

// Cleanup job processor
cleanupQueue.process(async (job) => {
  const { PasswordReset, EmailVerification, Session } = require('../models');
  const { Op } = require('sequelize');
  const now = new Date();

  const [pr, ev, sess] = await Promise.all([
    PasswordReset.destroy({ where: { expires_at: { [Op.lt]: now } } }),
    EmailVerification.destroy({ where: { expires_at: { [Op.lt]: now } } }),
    Session.destroy({ where: { expires_at: { [Op.lt]: now } } }),
  ]);
  logger.info(`Cleanup: removed ${pr} password resets, ${ev} verifications, ${sess} sessions`);
});

// Schedule cleanup every day at 2am
const cron = require('node-cron');
cron.schedule('0 2 * * *', () => {
  cleanupQueue.add({}, { attempts: 3, backoff: { type: 'exponential', delay: 2000 } });
  logger.info('Scheduled cleanup job queued');
});

emailQueue.on('failed', (job, err) => logger.error(`Email job failed: ${err.message}`, { jobId: job.id }));
cleanupQueue.on('failed', (job, err) => logger.error(`Cleanup job failed: ${err.message}`));

module.exports = { emailQueue, cleanupQueue, reportQueue };
