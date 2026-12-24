// backend/src/controllers/meetings.controller.js
const { MeetingRequest, User, Company } = require('../models');
const { emailQueue } = require('../jobs/queue');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const { getPagination } = require('../utils/paginate');

const list = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const where = {};
    if (req.query.type === 'sent') where.requester_id = req.user.id;
    else if (req.query.type === 'received') where.target_id = req.user.id;
    else where[require('sequelize').Op.or] = [{ requester_id: req.user.id }, { target_id: req.user.id }];
    if (req.query.status) where.status = req.query.status;

    const { count, rows } = await MeetingRequest.findAndCountAll({
      where,
      include: [
        { model: User, as: 'requester', attributes: ['uuid', 'first_name', 'last_name', 'avatar_url'] },
        { model: User, as: 'target', attributes: ['uuid', 'first_name', 'last_name', 'avatar_url'] },
        { model: Company, as: 'requesterCompany', attributes: ['id', 'name', 'logo_url', 'type'] },
        { model: Company, as: 'targetCompany', attributes: ['id', 'name', 'logo_url', 'type'] },
      ],
      order: [['created_at', 'DESC']],
      limit, offset,
    });
    return ApiResponse.paginated(res, rows, count, page, limit);
  } catch (err) { next(err); }
};

const create = async (req, res, next) => {
  try {
    const { target_id, message, proposed_time, meeting_day, meeting_slot, requester_company_id, target_company_id } = req.body;

    const target = await User.findOne({ where: { uuid: target_id, is_deleted: false } });
    if (!target) throw ApiError.notFound('Target user not found');
    if (target.id === req.user.id) throw ApiError.badRequest('Cannot request meeting with yourself');

    const existing = await MeetingRequest.findOne({
      where: { requester_id: req.user.id, target_id: target.id, status: { [require('sequelize').Op.in]: ['pending', 'accepted'] } },
    });
    if (existing) throw ApiError.conflict('You already have an active meeting request with this person');

    const meeting = await MeetingRequest.create({
      requester_id: req.user.id,
      target_id: target.id,
      requester_company_id, target_company_id, message, proposed_time, meeting_day, meeting_slot,
    });

    await emailQueue.add({
      type: 'meetingRequest', to: target.email,
      data: {
        requesterName: `${req.user.first_name} ${req.user.last_name}`,
        requesterCompany: `${require('../config/brand').name} participant`,
        message,
        dashboardUrl: `${process.env.FRONTEND_URL}/dashboard/meetings`,
      },
    });

    return ApiResponse.created(res, meeting);
  } catch (err) { next(err); }
};

const respond = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['accepted', 'declined'].includes(status)) throw ApiError.badRequest('Status must be accepted or declined');

    const meeting = await MeetingRequest.findOne({ where: { id: req.params.id, target_id: req.user.id } });
    if (!meeting) throw ApiError.notFound('Meeting request not found');
    if (meeting.status !== 'pending') throw ApiError.badRequest('Meeting request is no longer pending');

    await meeting.update({ status });
    return ApiResponse.success(res, meeting, `Meeting request ${status}`);
  } catch (err) { next(err); }
};

const cancel = async (req, res, next) => {
  try {
    const meeting = await MeetingRequest.findOne({ where: { id: req.params.id, requester_id: req.user.id } });
    if (!meeting) throw ApiError.notFound('Meeting request not found');
    await meeting.update({ status: 'cancelled' });
    return ApiResponse.success(res, null, 'Meeting request cancelled');
  } catch (err) { next(err); }
};

module.exports = { list, create, respond, cancel };
