// backend/src/routes/v1/news.routes.js
const express = require('express');
const router = express.Router();
const ctrl = require('../../controllers/news.controller');
const { authenticateAdmin } = require('../../middleware/auth');
const { cache } = require('../../middleware/cache');

router.get('/', cache(300), ctrl.list);
router.get('/:slug', cache(300), ctrl.getBySlug);
router.post('/', authenticateAdmin, ctrl.create);
router.put('/:id', authenticateAdmin, ctrl.update);
router.delete('/:id', authenticateAdmin, ctrl.remove);

module.exports = router;
