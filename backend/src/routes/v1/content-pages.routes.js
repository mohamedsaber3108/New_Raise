// backend/src/routes/v1/content-pages.routes.js
const express = require('express');
const router = express.Router();
const ctrl = require('../../controllers/contentPages.controller');
const { authenticateAdmin } = require('../../middleware/auth');
const { cache } = require('../../middleware/cache');

// Admin routes MUST come before /:slug and /:id wildcards
router.get('/admin/all',      authenticateAdmin, ctrl.listAll);
router.get('/admin/id/:id',   authenticateAdmin, ctrl.getById);
router.post('/',              authenticateAdmin, ctrl.create);
router.put('/:id',            authenticateAdmin, ctrl.update);
router.delete('/:id',         authenticateAdmin, ctrl.remove);

// Public routes — wildcard last
router.get('/',               cache(120), ctrl.list);
router.get('/:slug',          cache(120), ctrl.getBySlug);

module.exports = router;
