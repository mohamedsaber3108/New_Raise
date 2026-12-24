// backend/src/services/email.service.js
const { SendEmailCommand } = require('@aws-sdk/client-ses');
const { sesClient } = require('../config/aws');
const nodemailer = require('nodemailer');
const logger = require('../utils/logger');
const brand = require('../config/brand');

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const FROM = process.env.AWS_SES_FROM || brand.email;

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
    subject: `Welcome to ${brand.name}, ${data.firstName}!`,
    html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
      <h1 style="color:#F69443">Welcome to ${brand.name}</h1>
      <p>Hi ${data.firstName},</p>
      <p>Welcome to ${brand.name}. Please verify your email to get started.</p>
      <a href="${data.verifyUrl}" style="background:#F69443;color:#0B0A09;padding:12px 24px;text-decoration:none;border-radius:6px;display:inline-block;margin:16px 0">Verify Email</a>
      <p>This link expires in 24 hours.</p>
    </div>`,
  }),
  verify: (data) => ({
    subject: `Verify your ${brand.name} account email`,
    html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
      <h2 style="color:#F69443">Email Verification</h2>
      <p>Click the button below to verify your email address:</p>
      <a href="${data.verifyUrl}" style="background:#F69443;color:#0B0A09;padding:12px 24px;text-decoration:none;border-radius:6px;display:inline-block;margin:16px 0">Verify Email</a>
      <p>This link expires in 24 hours. If you didn't create an account, please ignore this email.</p>
    </div>`,
  }),
  resetPassword: (data) => ({
    subject: `Reset your ${brand.name} password`,
    html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
      <h2 style="color:#F69443">Password Reset</h2>
      <p>Hi ${data.firstName},</p>
      <p>Click the button below to reset your password:</p>
      <a href="${data.resetUrl}" style="background:#F69443;color:#0B0A09;padding:12px 24px;text-decoration:none;border-radius:6px;display:inline-block;margin:16px 0">Reset Password</a>
      <p>This link expires in 1 hour and can only be used once.</p>
      <p>If you didn't request this, please ignore this email.</p>
    </div>`,
  }),
  ticketConfirmation: (data) => ({
    subject: `Your ${brand.name} ticket: ${data.ticketName}`,
    html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
      <h2 style="color:#F69443">Ticket Confirmed!</h2>
      <p>Hi ${data.firstName},</p>
      <p>Your <strong>${data.ticketName}</strong> ticket has been confirmed.</p>
      <p><strong>Order ID:</strong> ${data.orderId}</p>
      <p><strong>Amount paid:</strong> ${data.amount}</p>
      ${data.qrCode ? `<p>Your QR code for event entry:</p><img src="${data.qrCode}" alt="QR Code" style="width:200px">` : ''}
      <p>See you in Cairo.</p>
    </div>`,
  }),
  applicationReceived: (data) => {
    const ar = data.lang === 'ar';
    return {
      subject: ar ? `استلمنا طلبك في ${brand.name} (${data.ref})` : `We have your ${brand.name} application (${data.ref})`,
      html: `<div dir="${ar ? 'rtl' : 'ltr'}" style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#0B0A09">
      <h2>${ar ? 'وصلنا طلبك' : 'Your application is in'}</h2>
      <p>${ar ? 'أهلاً' : 'Hello'} ${esc(data.name)},</p>
      <p>${ar ? 'الرقم المرجعي لطلبك:' : 'Your reference code is:'}</p>
      <p style="font-size:26px;font-weight:bold;letter-spacing:3px" dir="ltr">${esc(data.ref)}</p>
      <p>${ar ? 'احتفظ به لمتابعة حالة الطلب على الموقع. سنرد عليك على هذا البريد.' : 'Keep it to check your status on the website. We will reply to this address.'}</p>
      <p>${brand.name}<br>${brand.email}</p>
    </div>`,
    };
  },
  meetingRequest: (data) => ({
    subject: `Meeting request from ${data.requesterName} on ${brand.name}`,
    html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
      <h2 style="color:#F69443">New Meeting Request</h2>
      <p>${data.requesterName} from ${data.requesterCompany} wants to meet with you.</p>
      <p><strong>Message:</strong> ${data.message || 'No message provided.'}</p>
      <a href="${data.dashboardUrl}" style="background:#F69443;color:#0B0A09;padding:12px 24px;text-decoration:none;border-radius:6px;display:inline-block;margin:16px 0">View Request</a>
    </div>`,
  }),
};

module.exports = { sendEmail, templates };
