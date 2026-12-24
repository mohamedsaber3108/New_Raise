// backend/src/routes/v1/tracks.routes.js
const express = require('express');
const router = express.Router();
const ctrl = require('../../controllers/tracks.controller');
const { authenticateAdmin } = require('../../middleware/auth');
const { cache } = require('../../middleware/cache');

router.get('/',     cache(300), ctrl.list);
router.get('/:id',  cache(300), ctrl.getById);
router.post('/',    authenticateAdmin, ctrl.create);
router.put('/:id',  authenticateAdmin, ctrl.update);
router.delete('/:id', authenticateAdmin, ctrl.remove);

module.exports = router;
