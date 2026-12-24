// backend/src/routes/v1/index.js
const express = require('express');
const router = express.Router();

router.use('/auth',           require('./auth.routes'));
router.use('/users',          require('./user.routes'));
router.use('/speakers',       require('./speakers.routes'));
router.use('/sessions',       require('./sessions.routes'));
router.use('/companies',      require('./companies.routes'));
router.use('/tickets',        require('./tickets.routes'));
router.use('/meetings',       require('./meetings.routes'));
router.use('/news',           require('./news.routes'));
router.use('/faq',            require('./faq.routes'));
router.use('/tracks',         require('./tracks.routes'));
router.use('/discounts',      require('./discounts.routes'));
router.use('/content-pages',  require('./content-pages.routes'));
router.use('/settings',       require('./settings.routes'));
router.use('/admin',          require('./admin.routes'));
router.use('/stripe',         require('./stripe.routes'));
router.use('/applications',   require('./applications.routes'));

module.exports = router;
