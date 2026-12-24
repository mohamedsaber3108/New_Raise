// backend/src/routes/v1/applications.routes.js
const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const ctrl = require('../../controllers/applications.controller');
const { authenticateAdmin } = require('../../middleware/auth');

const formLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: parseInt(process.env.FORM_RATE_LIMIT_MAX) || 12,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many submissions from this connection. Please try again in 15 minutes.' },
});

router.post('/', formLimiter, ctrl.create);
router.post('/status', formLimiter, ctrl.status);
router.get('/export', authenticateAdmin, ctrl.exportCsv);
router.get('/', authenticateAdmin, ctrl.list);
router.patch('/:id', authenticateAdmin, ctrl.update);

module.exports = router;
