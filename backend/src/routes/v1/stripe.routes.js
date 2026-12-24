// backend/src/routes/v1/stripe.routes.js
const express = require('express');
const router = express.Router();
const { handleWebhook } = require('../../controllers/stripe.controller');

// NOTE: This route uses raw body — configured in app.js before json() middleware
// POST /api/v1/stripe/webhook
router.post('/webhook', handleWebhook);

module.exports = router;
