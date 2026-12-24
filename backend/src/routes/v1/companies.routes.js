// backend/src/routes/v1/companies.routes.js
const express = require('express');
const router = express.Router();
const ctrl = require('../../controllers/companies.controller');
const { authenticate, authenticateAdmin, optionalAuth } = require('../../middleware/auth');
const upload = require('../../middleware/upload');
const { cache } = require('../../middleware/cache');

router.get('/', cache(180), ctrl.list);
router.get('/:id', cache(180), ctrl.getById);
router.post('/', authenticate, upload.single('logo'), ctrl.create);
router.put('/:id', authenticateAdmin, upload.single('logo'), ctrl.update);
router.delete('/:id', authenticateAdmin, ctrl.remove);

module.exports = router;
