// backend/src/routes/v1/sessions.routes.js
const express = require('express');
const router = express.Router();
const ctrl = require('../../controllers/sessions.controller');
const { authenticate, authenticateAdmin } = require('../../middleware/auth');
const { cache } = require('../../middleware/cache');

router.get('/', cache(120), ctrl.list);
router.get('/:id', cache(120), ctrl.getById);
router.post('/', authenticateAdmin, ctrl.create);
router.put('/:id', authenticateAdmin, ctrl.update);
router.delete('/:id', authenticateAdmin, ctrl.remove);
router.post('/:id/register', authenticate, ctrl.register);
router.delete('/:id/register', authenticate, ctrl.unregister);

module.exports = router;
