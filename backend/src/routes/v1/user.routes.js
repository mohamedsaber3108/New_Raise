// backend/src/routes/v1/user.routes.js
const express = require('express');
const router = express.Router();
const user = require('../../controllers/user.controller');
const { authenticate } = require('../../middleware/auth');
const validate = require('../../middleware/validate');
const upload = require('../../middleware/upload');
const Joi = require('joi');

const updateSchema = Joi.object({
  first_name: Joi.string().min(1).max(100).optional(),
  last_name: Joi.string().min(1).max(100).optional(),
  phone: Joi.string().max(50).optional().allow('', null),
  bio: Joi.string().max(1000).optional().allow('', null),
  country: Joi.string().max(100).optional().allow('', null),
  language: Joi.string().valid('en', 'ar').optional(),
});

const passwordSchema = Joi.object({
  current_password: Joi.string().required(),
  new_password: Joi.string().min(8).max(128).required(),
});

router.use(authenticate);

router.get('/me', user.getMe);
router.put('/me', validate(updateSchema), user.updateMe);
router.delete('/me', user.deleteMe);
router.post('/me/avatar', upload.single('avatar'), user.uploadAvatar);
router.put('/me/password', validate(passwordSchema), user.changePassword);
router.get('/me/sessions', user.getSessions);
router.delete('/me/sessions/:id', user.revokeSession);
router.get('/me/notifications', user.getNotifications);
router.put('/me/notifications/:id/read', user.markNotificationRead);
router.delete('/me/notifications', user.clearNotifications);
router.get('/me/orders', user.getMyOrders);

module.exports = router;
