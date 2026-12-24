// backend/src/routes/v1/meetings.routes.js
const express = require('express');
const router = express.Router();
const ctrl = require('../../controllers/meetings.controller');
const { authenticate } = require('../../middleware/auth');
const Joi = require('joi');
const validate = require('../../middleware/validate');

const createSchema = Joi.object({
  target_id: Joi.string().uuid().required(),
  message: Joi.string().max(1000).optional().allow('', null),
  proposed_time: Joi.string().max(100).optional().allow('', null),
  meeting_day: Joi.number().integer().optional().allow(null),
  meeting_slot: Joi.string().max(50).optional().allow('', null),
  requester_company_id: Joi.string().uuid().optional().allow(null),
  target_company_id: Joi.string().uuid().optional().allow(null),
});

router.use(authenticate);
router.get('/', ctrl.list);
router.post('/', validate(createSchema), ctrl.create);
router.put('/:id/respond', validate(Joi.object({ status: Joi.string().valid('accepted', 'declined').required() })), ctrl.respond);
router.delete('/:id', ctrl.cancel);

module.exports = router;
