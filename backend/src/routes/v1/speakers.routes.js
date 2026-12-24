// backend/src/routes/v1/speakers.routes.js
const express = require('express');
const router = express.Router();
const ctrl = require('../../controllers/speakers.controller');
const { authenticate, authenticateAdmin } = require('../../middleware/auth');
const upload = require('../../middleware/upload');
const { cache } = require('../../middleware/cache');

router.get('/', cache(300), ctrl.list);
router.get('/:id', cache(300), ctrl.getById);
router.post('/', authenticateAdmin, upload.single('photo'), ctrl.create);
router.put('/:id', authenticateAdmin, upload.single('photo'), ctrl.update);
router.delete('/:id', authenticateAdmin, ctrl.remove);

module.exports = router;
