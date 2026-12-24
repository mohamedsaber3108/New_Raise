// backend/src/routes/v1/discounts.routes.js
const express = require('express');
const router = express.Router();
const ctrl = require('../../controllers/discounts.controller');
const { authenticateAdmin } = require('../../middleware/auth');

// All discount routes are admin-only
router.use(authenticateAdmin);

router.get('/',           ctrl.list);
router.get('/:id',        ctrl.getById);
router.post('/',          ctrl.create);
router.put('/:id',        ctrl.update);
router.put('/:id/toggle', ctrl.toggle);
router.delete('/:id',     ctrl.remove);

module.exports = router;
