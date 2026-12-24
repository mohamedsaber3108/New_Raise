// backend/src/jobs/email.job.js
// Email job processor — handles all outbound email jobs from the Bull queue.
// Import this file once at startup (done via queue.js) to register the processor.
//
// Supported job types (set via job.data.type):
//   welcome         — new user registration
//   resetPassword   — password reset request
//   verify          — resend email verification
//   orderConfirm    — ticket purchase confirmation
//   meetingRequest  — investor-startup meeting request

const { emailQueue } = require('./queue');
const { sendEmail, templates } = require('../services/email.service');
const logger = require('../utils/logger');

// Processor already registered in queue.js — this file adds typed helpers
// and documents the job interface for clarity.

/**
 * Add a welcome email job to the queue.
 */
const queueWelcomeEmail = (to, data) =>
  emailQueue.add({ type: 'welcome', to, data }, { attempts: 3, backoff: { type: 'exponential', delay: 2000 } });

/**
 * Add a password reset email job to the queue.
 */
const queueResetEmail = (to, data) =>
  emailQueue.add({ type: 'resetPassword', to, data }, { attempts: 3, backoff: { type: 'exponential', delay: 2000 } });

/**
 * Add an email verification job to the queue.
 */
const queueVerifyEmail = (to, data) =>
  emailQueue.add({ type: 'verify', to, data }, { attempts: 3, backoff: { type: 'exponential', delay: 2000 } });

/**
 * Add an order confirmation email job.
 */
const queueOrderConfirmEmail = (to, data) =>
  emailQueue.add({ type: 'orderConfirm', to, data }, { attempts: 3, backoff: { type: 'exponential', delay: 2000 } });

/**
 * Get queue health stats (pending, active, failed).
 */
const getQueueStats = async () => {
  const [waiting, active, completed, failed] = await Promise.all([
    emailQueue.getWaitingCount(),
    emailQueue.getActiveCount(),
    emailQueue.getCompletedCount(),
    emailQueue.getFailedCount(),
  ]);
  return { waiting, active, completed, failed };
};

// Log failed jobs
emailQueue.on('failed', (job, err) => {
  logger.error(`Email job ${job.id} (${job.data.type} → ${job.data.to}) failed: ${err.message}`);
});

emailQueue.on('completed', (job) => {
  logger.info(`Email job ${job.id} (${job.data.type} → ${job.data.to}) completed`);
});

module.exports = { queueWelcomeEmail, queueResetEmail, queueVerifyEmail, queueOrderConfirmEmail, getQueueStats };
