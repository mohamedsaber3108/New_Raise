// backend/seeders/20240101000001-seed-initial-data.js
'use strict';
const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');

const BCRYPT_ROUNDS = 12;

module.exports = {
  async up(queryInterface) {
    const now = new Date();

    // ─── ADMINS (3 accounts) ─────────────────────────────────────────────────
    const superAdminHash  = await bcrypt.hash('SuperAdmin@2025!', BCRYPT_ROUNDS);
    const adminHash       = await bcrypt.hash('Admin@2025!',      BCRYPT_ROUNDS);
    const moderatorHash   = await bcrypt.hash('Moderator@2025!',  BCRYPT_ROUNDS);

    await queryInterface.bulkInsert('admins', [
      {
        email:         'superadmin@gmail.com',
        password_hash: superAdminHash,
        name:          'Super Admin',
        role:          'super_admin',
        permissions:   JSON.stringify({}),
        totp_enabled:  false,
        is_active:     true,
        created_at:    now,
        updated_at:    now,
      },
      {
        email:         'admin@gmail.com',
        password_hash: adminHash,
        name:          'Admin User',
        role:          'admin',
        permissions:   JSON.stringify({}),
        totp_enabled:  false,
        is_active:     true,
        created_at:    now,
        updated_at:    now,
      },
      {
        email:         'moderator@gmail.com',
        password_hash: moderatorHash,
        name:          'Moderator User',
        role:          'moderator',
        permissions:   JSON.stringify({}),
        totp_enabled:  false,
        is_active:     true,
        created_at:    now,
        updated_at:    now,
      },
    ]);

    // ─── USERS (1 regular user account) ──────────────────────────────────────
    const userHash = await bcrypt.hash('User@2025!', BCRYPT_ROUNDS);
    await queryInterface.bulkInsert('users', [
      {
        uuid:           uuidv4(),
        first_name:     'Test',
        last_name:      'User',
        email:          'user@gmail.com',
        password_hash:  userHash,
        role:           'attendee',
        status:         'active',
        email_verified: true,
        language:       'en',
        created_at:     now,
        updated_at:     now,
      },
    ]);

    // ─── TICKET PRODUCTS ─────────────────────────────────────────────────────
    const ticketId1 = uuidv4();
    const ticketId2 = uuidv4();
    const ticketId3 = uuidv4();
    const ticketId4 = uuidv4();
    await queryInterface.bulkInsert('ticket_products', [
      {
        id: ticketId1, name: 'Explorer', name_ar: 'مستكشف',
        description: 'General admission to all keynotes and sessions',
        tier: 'explorer', price_cents: 49900, early_bird_price_cents: 29900,
        early_bird_deadline: new Date('2025-08-01'), currency: 'USD',
        capacity: 500, sold_count: 0,
        features: JSON.stringify(['General admission to all keynotes', 'Access to Exhibition Hall', 'Networking lounge access', 'Digital event materials', 'Certificate of attendance']),
        is_active: true, created_at: now, updated_at: now,
      },
      {
        id: ticketId2, name: 'Professional', name_ar: 'محترف',
        description: 'Priority access + workshops + networking reception',
        tier: 'professional', price_cents: 119900, early_bird_price_cents: 79900,
        early_bird_deadline: new Date('2025-08-01'), currency: 'USD',
        capacity: 200, sold_count: 0,
        features: JSON.stringify(['Everything in Explorer', 'Priority seating at all sessions', 'Workshop & lab access', '1-on-1 meeting scheduling (5 slots)', 'VIP networking reception', 'Speaker meet & greet', 'Recorded session access']),
        is_active: true, created_at: now, updated_at: now,
      },
      {
        id: ticketId3, name: 'Investor', name_ar: 'مستثمر',
        description: 'Deal lounge + unlimited meetings + exclusive events',
        tier: 'investor', price_cents: 249900, early_bird_price_cents: 149900,
        early_bird_deadline: new Date('2025-08-01'), currency: 'USD',
        capacity: 100, sold_count: 0,
        features: JSON.stringify(['Everything in Professional', 'Deal Lounge access (unlimited meetings)', 'Startup portfolio preview', 'Private investor roundtables', 'Airport transfer & hotel concierge', 'Exclusive dinner with founders']),
        is_active: true, created_at: now, updated_at: now,
      },
      {
        id: ticketId4, name: 'Startup', name_ar: 'ناشئة',
        description: 'Free application-based startup access',
        tier: 'startup', price_cents: 0, currency: 'USD',
        capacity: 100, sold_count: 0,
        features: JSON.stringify(['General admission', 'Pitch competition eligibility', 'Investor matching (3 slots)', 'Startup exhibition booth (shared)', 'Mentor office hours']),
        is_active: true, created_at: now, updated_at: now,
      },
    ]);

    // ─── SITE SETTINGS ────────────────────────────────────────────────────────
    await queryInterface.bulkInsert('settings', [
      { key: 'site_name',     value: 'RAISE Experience Hub',                                      type: 'string',  group: 'general', is_public: true,  updated_at: now },
      { key: 'site_tagline',  value: "Africa & Middle East's Premier Startup & Investment Summit", type: 'string',  group: 'general', is_public: true,  updated_at: now },
      { key: 'event_date',    value: '2025-10-15',                                                 type: 'string',  group: 'event',   is_public: true,  updated_at: now },
      { key: 'event_location',value: 'Cairo, Egypt',                                               type: 'string',  group: 'event',   is_public: true,  updated_at: now },
      { key: 'event_days',    value: '3',                                                           type: 'number',  group: 'event',   is_public: true,  updated_at: now },
      { key: 'maintenance_mode', value: 'false',                                                    type: 'boolean', group: 'system',  is_public: false, updated_at: now },
    ]);

    // ─── FEATURE FLAGS ────────────────────────────────────────────────────────
    await queryInterface.bulkInsert('feature_flags', [
      { name: 'ticket_sales',        is_enabled: true,  description: 'Enable/disable ticket purchasing',                    updated_at: now },
      { name: 'meeting_requests',    is_enabled: true,  description: 'Enable/disable investor-startup meeting requests',    updated_at: now },
      { name: 'news_feed',           is_enabled: true,  description: 'Show/hide news section',                              updated_at: now },
      { name: 'startup_applications',is_enabled: true,  description: 'Open/close startup applications',                    updated_at: now },
      { name: 'live_stream',         is_enabled: false, description: 'Enable/disable live streaming feature',               updated_at: now },
    ]);

    // ─── SAMPLE SPEAKERS ──────────────────────────────────────────────────────
    await queryInterface.bulkInsert('speakers', [
      { id: uuidv4(), name: 'Ahmed Al-Rashid', role_title: 'Managing Partner',    company: 'Cairo Ventures',    category: 'investor',  featured: true,  status: 'active', created_at: now, updated_at: now },
      { id: uuidv4(), name: 'Sarah Chen',      role_title: 'CEO & Co-Founder',    company: 'TechScale Africa',  category: 'founder',   featured: true,  status: 'active', created_at: now, updated_at: now },
      { id: uuidv4(), name: 'Omar Hassan',     role_title: 'VP of Innovation',    company: 'MENA Accelerator',  category: 'ecosystem', featured: false, status: 'active', created_at: now, updated_at: now },
    ]);

    // ─── SAMPLE TRACKS ────────────────────────────────────────────────────────
    const trackId1 = uuidv4();
    const trackId2 = uuidv4();
    await queryInterface.bulkInsert('tracks', [
      { id: trackId1, name: 'Main Stage',     name_ar: 'المسرح الرئيسي',   color: '#FF6B35', created_at: now, updated_at: now },
      { id: trackId2, name: 'Investor Track', name_ar: 'مسار المستثمرين', color: '#00B4D8', created_at: now, updated_at: now },
    ]);

    // ─── SAMPLE FAQ ───────────────────────────────────────────────────────────
    await queryInterface.bulkInsert('faqs', [
      { id: uuidv4(), question: 'When and where is RAISE taking place?',         answer: 'RAISE Experience Hub takes place October 15–17, 2025, in Cairo, Egypt.',                                                                                                  category: 'general',  sort_order: 1, published: true, created_at: now, updated_at: now },
      { id: uuidv4(), question: 'How do I apply as a startup?',                  answer: 'Select the Startup ticket (free application-based), fill in your company details, and our team will review your application within 5 business days.',                      category: 'startups', sort_order: 2, published: true, created_at: now, updated_at: now },
      { id: uuidv4(), question: 'Can I get a refund for my ticket?',              answer: 'Tickets are refundable up to 30 days before the event. After that, tickets are non-refundable but transferable.',                                                          category: 'tickets',  sort_order: 3, published: true, created_at: now, updated_at: now },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('faqs',           null, {});
    await queryInterface.bulkDelete('feature_flags',  null, {});
    await queryInterface.bulkDelete('settings',       null, {});
    await queryInterface.bulkDelete('ticket_products',null, {});
    await queryInterface.bulkDelete('speakers',       null, {});
    await queryInterface.bulkDelete('tracks',         null, {});
    await queryInterface.bulkDelete('users',  { email: 'user@gmail.com' }, {});
    await queryInterface.bulkDelete('admins', {
      email: { [require('sequelize').Op.in]: ['superadmin@gmail.com', 'admin@gmail.com', 'moderator@gmail.com'] }
    }, {});
  },
};
