// backend/src/routes/v1/settings.routes.js
const express = require('express');
const router = express.Router();
const { getPublicSettings } = require('../../controllers/publicSettings.controller');
const { cache } = require('../../middleware/cache');

// GET /settings/public — cached 5 min, no auth needed
router.get('/public', cache(300), getPublicSettings);

module.exports = router;
