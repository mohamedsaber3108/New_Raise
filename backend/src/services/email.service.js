// backend/src/services/email.service.js
const { SendEmailCommand } = require('@aws-sdk/client-ses');
const { sesClient } = require('../config/aws');
const nodemailer = require('nodemailer');
const logger = require('../utils/logger');

const FROM = process.env.AWS_SES_FROM || 'noreply@raise.com';

const getTransporter = () => nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});

const sendEmail = async ({ to, subject, html, text }) => {
  if (process.env.NODE_ENV === 'test') {
    logger.debug(`[TEST] Email to ${to}: ${subject}`);
    return true;
  }

  try {
    await sesClient.send(new SendEmailCommand({
      Source: FROM,
      Destination: { ToAddresses: Array.isArray(to) ? to : [to] },
      Message: {
        Subject: { Data: subject, Charset: 'UTF-8' },
        Body: {
          Html: { Data: html, Charset: 'UTF-8' },
          ...(text && { Text: { Data: text, Charset: 'UTF-8' } }),
        },
      },
    }));
    logger.info(`Email sent via SES to ${to}`);
  } catch (sesErr) {
    logger.warn(`SES failed, falling back to SMTP: ${sesErr.message}`);
    try {
      const transporter = getTransporter();
      await transporter.sendMail({ from: FROM, to, subject, html, text });
      logger.info(`Email sent via SMTP to ${to}`);
    } catch (smtpErr) {
      logger.error(`Email delivery failed completely: ${smtpErr.message}`);
      throw smtpErr;
    }
  }
};

const templates = {
  welcome: (data) => ({
    subject: `Welcome to RAISE Experience Hub, ${data.firstName}!`,
    html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
      <h1 style="color:#FF6B35">Welcome to RAISE!</h1>
      <p>Hi ${data.firstName},</p>
      <p>Welcome to the RAISE Experience Hub. Please verify your email to get started.</p>
      <a href="${data.verifyUrl}" style="background:#FF6B35;color:white;padding:12px 24px;text-decoration:none;border-radius:6px;display:inline-block;margin:16px 0">Verify Email</a>
      <p>This link expires in 24 hours.</p>
    </div>`,
  }),
  verify: (data) => ({
    subject: 'Verify your RAISE account email',
    html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
      <h2 style="color:#FF6B35">Email Verification</h2>
      <p>Click the button below to verify your email address:</p>
      <a href="${data.verifyUrl}" style="background:#FF6B35;color:white;padding:12px 24px;text-decoration:none;border-radius:6px;display:inline-block;margin:16px 0">Verify Email</a>
      <p>This link expires in 24 hours. If you didn't create an account, please ignore this email.</p>
    </div>`,
  }),
  resetPassword: (data) => ({
    subject: 'Reset your RAISE password',
    html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
      <h2 style="color:#FF6B35">Password Reset</h2>
      <p>Hi ${data.firstName},</p>
      <p>Click the button below to reset your password:</p>
      <a href="${data.resetUrl}" style="background:#FF6B35;color:white;padding:12px 24px;text-decoration:none;border-radius:6px;display:inline-block;margin:16px 0">Reset Password</a>
      <p>This link expires in 1 hour and can only be used once.</p>
      <p>If you didn't request this, please ignore this email.</p>
    </div>`,
  }),
  ticketConfirmation: (data) => ({
    subject: `Your RAISE ticket: ${data.ticketName}`,
    html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
      <h2 style="color:#FF6B35">Ticket Confirmed!</h2>
      <p>Hi ${data.firstName},</p>
      <p>Your <strong>${data.ticketName}</strong> ticket has been confirmed.</p>
      <p><strong>Order ID:</strong> ${data.orderId}</p>
      <p><strong>Amount paid:</strong> ${data.amount}</p>
      ${data.qrCode ? `<p>Your QR code for event entry:</p><img src="${data.qrCode}" alt="QR Code" style="width:200px">` : ''}
      <p>See you at RAISE!</p>
    </div>`,
  }),
  meetingRequest: (data) => ({
    subject: `Meeting request from ${data.requesterName} on RAISE`,
    html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
      <h2 style="color:#FF6B35">New Meeting Request</h2>
      <p>${data.requesterName} from ${data.requesterCompany} wants to meet with you.</p>
      <p><strong>Message:</strong> ${data.message || 'No message provided.'}</p>
      <a href="${data.dashboardUrl}" style="background:#FF6B35;color:white;padding:12px 24px;text-decoration:none;border-radius:6px;display:inline-block;margin:16px 0">View Request</a>
    </div>`,
  }),
};

module.exports = { sendEmail, templates };
