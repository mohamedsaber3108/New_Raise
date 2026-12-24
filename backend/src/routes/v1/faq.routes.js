// backend/src/routes/v1/faq.routes.js
const express = require('express');
const router = express.Router();
const ctrl = require('../../controllers/faq.controller');
const { authenticateAdmin } = require('../../middleware/auth');
const { cache } = require('../../middleware/cache');

router.get('/', cache(600), ctrl.list);
router.post('/', authenticateAdmin, ctrl.create);
router.put('/:id', authenticateAdmin, ctrl.update);
router.delete('/:id', authenticateAdmin, ctrl.remove);

module.exports = router;
