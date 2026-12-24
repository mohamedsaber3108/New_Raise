// backend/src/models/index.js
const User = require('./User');
const Admin = require('./Admin');
const Session = require('./Session');
const PasswordReset = require('./PasswordReset');
const EmailVerification = require('./EmailVerification');
const OAuthAccount = require('./OAuthAccount');
const Speaker = require('./Speaker');
const Track = require('./Track');
const ProgramSession = require('./ProgramSession');
const SessionRegistration = require('./SessionRegistration');
const Company = require('./Company');
const TicketProduct = require('./TicketProduct');
const Order = require('./Order');
const DiscountCode = require('./DiscountCode');
const MeetingRequest = require('./MeetingRequest');
const NewsPost = require('./NewsPost');
const FAQ = require('./FAQ');
const Notification = require('./Notification');
const Media = require('./Media');
const Setting = require('./Setting');
const FeatureFlag = require('./FeatureFlag');
const ActivityLog = require('./ActivityLog');
const EmailTemplate = require('./EmailTemplate');
const ContentPage = require('./ContentPage');
const Application = require('./Application');

// ===== Associations =====

// User associations
User.hasMany(Session, { foreignKey: 'user_id', as: 'sessions', onDelete: 'CASCADE' });
Session.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(OAuthAccount, { foreignKey: 'user_id', as: 'oauthAccounts', onDelete: 'CASCADE' });
OAuthAccount.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(EmailVerification, { foreignKey: 'user_id', as: 'emailVerifications', onDelete: 'CASCADE' });
EmailVerification.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(Order, { foreignKey: 'user_id', as: 'orders' });
Order.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(Notification, { foreignKey: 'user_id', as: 'notifications', onDelete: 'CASCADE' });
Notification.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(Company, { foreignKey: 'user_id', as: 'companies' });
Company.belongsTo(User, { foreignKey: 'user_id', as: 'owner' });

User.hasMany(SessionRegistration, { foreignKey: 'user_id', as: 'sessionRegistrations' });
SessionRegistration.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(MeetingRequest, { foreignKey: 'requester_id', as: 'sentMeetings' });
User.hasMany(MeetingRequest, { foreignKey: 'target_id', as: 'receivedMeetings' });
MeetingRequest.belongsTo(User, { foreignKey: 'requester_id', as: 'requester' });
MeetingRequest.belongsTo(User, { foreignKey: 'target_id', as: 'target' });

// ProgramSession ↔ Track
Track.hasMany(ProgramSession, { foreignKey: 'track_id', as: 'sessions' });
ProgramSession.belongsTo(Track, { foreignKey: 'track_id', as: 'track' });

ProgramSession.hasMany(SessionRegistration, { foreignKey: 'session_id', as: 'registrations' });
SessionRegistration.belongsTo(ProgramSession, { foreignKey: 'session_id', as: 'session' });

// TicketProduct ↔ Order
TicketProduct.hasMany(Order, { foreignKey: 'ticket_product_id', as: 'orders' });
Order.belongsTo(TicketProduct, { foreignKey: 'ticket_product_id', as: 'ticketProduct' });

ActivityLog.belongsTo(Admin, { foreignKey: 'admin_id', as: 'admin', constraints: false });

// Company ↔ MeetingRequest
Company.hasMany(MeetingRequest, { foreignKey: 'requester_company_id', as: 'sentMeetings' });
Company.hasMany(MeetingRequest, { foreignKey: 'target_company_id', as: 'receivedMeetings' });

module.exports = {
  User, Admin, Session, PasswordReset, EmailVerification, OAuthAccount,
  Speaker, Track, ProgramSession, SessionRegistration,
  Company, TicketProduct, Order, DiscountCode, MeetingRequest,
  NewsPost, FAQ, Notification, Media,
  Setting, FeatureFlag, ActivityLog, EmailTemplate, ContentPage, Application,
};
