// backend/src/routes/v1/tickets.routes.js
const express = require('express');
const router = express.Router();
const ctrl = require('../../controllers/tickets.controller');
const { authenticate, authenticateAdmin } = require('../../middleware/auth');
const { cache } = require('../../middleware/cache');

router.get('/products', cache(300), ctrl.listProducts);
router.get('/products/:id', cache(300), ctrl.getProduct);
router.post('/validate-discount', authenticate, ctrl.validateDiscount);
router.post('/orders', authenticate, ctrl.createOrder);
router.post('/products', authenticateAdmin, ctrl.createProduct);
router.put('/products/:id', authenticateAdmin, ctrl.updateProduct);
router.delete('/products/:id', authenticateAdmin, ctrl.deleteProduct);

module.exports = router;
