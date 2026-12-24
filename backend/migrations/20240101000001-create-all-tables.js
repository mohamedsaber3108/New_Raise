// backend/migrations/20240101000001-create-all-tables.js
'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Users
    await queryInterface.createTable('users', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      uuid: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, allowNull: false, unique: true },
      first_name: { type: Sequelize.STRING(100), allowNull: false },
      last_name: { type: Sequelize.STRING(100), allowNull: false },
      email: { type: Sequelize.STRING(255), allowNull: false, unique: true },
      password_hash: { type: Sequelize.STRING(255), allowNull: true },
      avatar_url: { type: Sequelize.TEXT, allowNull: true },
      role: { type: Sequelize.ENUM('attendee','startup','investor','speaker','partner','moderator'), defaultValue: 'attendee' },
      status: { type: Sequelize.ENUM('active','inactive','banned','pending'), defaultValue: 'active' },
      email_verified: { type: Sequelize.BOOLEAN, defaultValue: false },
      provider: { type: Sequelize.STRING(50), allowNull: true },
      provider_id: { type: Sequelize.STRING(255), allowNull: true },
      is_deleted: { type: Sequelize.BOOLEAN, defaultValue: false },
      deleted_at: { type: Sequelize.DATE, allowNull: true },
      last_login: { type: Sequelize.DATE, allowNull: true },
      language: { type: Sequelize.ENUM('en','ar'), defaultValue: 'en' },
      phone: { type: Sequelize.STRING(50), allowNull: true },
      bio: { type: Sequelize.TEXT, allowNull: true },
      country: { type: Sequelize.STRING(100), allowNull: true },
      created_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
      updated_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
    });

    // Admins
    await queryInterface.createTable('admins', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      email: { type: Sequelize.STRING(255), allowNull: false, unique: true },
      password_hash: { type: Sequelize.STRING(255), allowNull: false },
      name: { type: Sequelize.STRING(200), allowNull: false },
      role: { type: Sequelize.ENUM('super_admin','admin','moderator'), defaultValue: 'admin' },
      permissions: { type: Sequelize.JSON, defaultValue: {} },
      totp_secret: { type: Sequelize.STRING(255), allowNull: true },
      totp_enabled: { type: Sequelize.BOOLEAN, defaultValue: false },
      is_active: { type: Sequelize.BOOLEAN, defaultValue: true },
      last_login: { type: Sequelize.DATE, allowNull: true },
      created_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
      updated_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
    });

    // Sessions
    await queryInterface.createTable('sessions', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      user_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'users', key: 'id' }, onDelete: 'CASCADE' },
      token_hash: { type: Sequelize.STRING(255), allowNull: false },
      refresh_token_hash: { type: Sequelize.STRING(255), allowNull: true },
      expires_at: { type: Sequelize.DATE, allowNull: false },
      ip_address: { type: Sequelize.STRING(45), allowNull: true },
      user_agent: { type: Sequelize.TEXT, allowNull: true },
      is_revoked: { type: Sequelize.BOOLEAN, defaultValue: false },
      created_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
    });

    // Password Resets
    await queryInterface.createTable('password_resets', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      email: { type: Sequelize.STRING(255), allowNull: false },
      token_hash: { type: Sequelize.STRING(255), allowNull: false },
      expires_at: { type: Sequelize.DATE, allowNull: false },
      used: { type: Sequelize.BOOLEAN, defaultValue: false },
      created_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
    });

    // Email Verifications
    await queryInterface.createTable('email_verifications', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      user_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'users', key: 'id' }, onDelete: 'CASCADE' },
      token_hash: { type: Sequelize.STRING(255), allowNull: false },
      expires_at: { type: Sequelize.DATE, allowNull: false },
      used: { type: Sequelize.BOOLEAN, defaultValue: false },
      created_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
    });

    // OAuth Accounts
    await queryInterface.createTable('oauth_accounts', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      user_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'users', key: 'id' }, onDelete: 'CASCADE' },
      provider: { type: Sequelize.ENUM('google','github','facebook','linkedin'), allowNull: false },
      provider_id: { type: Sequelize.STRING(255), allowNull: false },
      access_token: { type: Sequelize.TEXT, allowNull: true },
      refresh_token: { type: Sequelize.TEXT, allowNull: true },
      created_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
    });

    // Speakers
    await queryInterface.createTable('speakers', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      user_id: { type: Sequelize.INTEGER, allowNull: true },
      name: { type: Sequelize.STRING(200), allowNull: false },
      role_title: { type: Sequelize.STRING(200), allowNull: true },
      company: { type: Sequelize.STRING(200), allowNull: true },
      bio: { type: Sequelize.TEXT, allowNull: true },
      photo_url: { type: Sequelize.TEXT, allowNull: true },
      category: { type: Sequelize.STRING(100), allowNull: true },
      linkedin_url: { type: Sequelize.TEXT, allowNull: true },
      twitter_url: { type: Sequelize.TEXT, allowNull: true },
      featured: { type: Sequelize.BOOLEAN, defaultValue: false },
      status: { type: Sequelize.ENUM('active','inactive','pending'), defaultValue: 'active' },
      created_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
      updated_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
    });

    // Tracks
    await queryInterface.createTable('tracks', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      name: { type: Sequelize.STRING(200), allowNull: false },
      name_ar: { type: Sequelize.STRING(200), allowNull: true },
      description: { type: Sequelize.TEXT, allowNull: true },
      color: { type: Sequelize.STRING(20), allowNull: true },
      created_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
      updated_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
    });

    // Program Sessions
    await queryInterface.createTable('program_sessions', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      title: { type: Sequelize.STRING(500), allowNull: false },
      title_ar: { type: Sequelize.STRING(500), allowNull: true },
      description: { type: Sequelize.TEXT, allowNull: true },
      session_type: { type: Sequelize.ENUM('keynote','panel','workshop','pitch','networking','fireside','roundtable'), allowNull: true },
      day: { type: Sequelize.INTEGER, allowNull: true },
      start_time: { type: Sequelize.STRING(10), allowNull: true },
      end_time: { type: Sequelize.STRING(10), allowNull: true },
      venue: { type: Sequelize.STRING(200), allowNull: true },
      capacity: { type: Sequelize.INTEGER, allowNull: true },
      booked_count: { type: Sequelize.INTEGER, defaultValue: 0 },
      track_id: { type: Sequelize.UUID, allowNull: true, references: { model: 'tracks', key: 'id' } },
      speaker_ids: { type: Sequelize.JSON, defaultValue: [] },
      status: { type: Sequelize.ENUM('scheduled','live','completed','cancelled'), defaultValue: 'scheduled' },
      created_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
      updated_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
    });

    // Session Registrations
    await queryInterface.createTable('session_registrations', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      user_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'users', key: 'id' } },
      session_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'program_sessions', key: 'id' } },
      status: { type: Sequelize.ENUM('registered','waitlisted','cancelled','attended'), defaultValue: 'registered' },
      created_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
    });

    // Companies
    await queryInterface.createTable('companies', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      user_id: { type: Sequelize.INTEGER, allowNull: true, references: { model: 'users', key: 'id' } },
      name: { type: Sequelize.STRING(300), allowNull: false },
      type: { type: Sequelize.ENUM('startup','investor','partner','sponsor'), defaultValue: 'startup' },
      description: { type: Sequelize.TEXT, allowNull: true },
      logo_url: { type: Sequelize.TEXT, allowNull: true },
      website: { type: Sequelize.TEXT, allowNull: true },
      country: { type: Sequelize.STRING(100), allowNull: true },
      sector: { type: Sequelize.STRING(200), allowNull: true },
      stage: { type: Sequelize.STRING(100), allowNull: true },
      founded_year: { type: Sequelize.INTEGER, allowNull: true },
      team_size: { type: Sequelize.STRING(50), allowNull: true },
      traction: { type: Sequelize.TEXT, allowNull: true },
      pitch_deck_url: { type: Sequelize.TEXT, allowNull: true },
      investment_thesis: { type: Sequelize.TEXT, allowNull: true },
      portfolio_count: { type: Sequelize.INTEGER, allowNull: true },
      ticket_size: { type: Sequelize.STRING(100), allowNull: true },
      geography: { type: Sequelize.STRING(200), allowNull: true },
      sponsor_tier: { type: Sequelize.ENUM('platinum','gold','silver','bronze'), allowNull: true },
      booth_number: { type: Sequelize.STRING(20), allowNull: true },
      featured: { type: Sequelize.BOOLEAN, defaultValue: false },
      status: { type: Sequelize.ENUM('active','inactive','pending','approved','rejected'), defaultValue: 'pending' },
      created_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
      updated_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
    });

    // Ticket Products
    await queryInterface.createTable('ticket_products', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      name: { type: Sequelize.STRING(200), allowNull: false },
      name_ar: { type: Sequelize.STRING(200), allowNull: true },
      description: { type: Sequelize.TEXT, allowNull: true },
      tier: { type: Sequelize.ENUM('explorer','professional','investor','startup'), allowNull: true },
      price_cents: { type: Sequelize.INTEGER, allowNull: false },
      early_bird_price_cents: { type: Sequelize.INTEGER, allowNull: true },
      early_bird_deadline: { type: Sequelize.DATE, allowNull: true },
      currency: { type: Sequelize.STRING(3), defaultValue: 'USD' },
      capacity: { type: Sequelize.INTEGER, allowNull: true },
      sold_count: { type: Sequelize.INTEGER, defaultValue: 0 },
      features: { type: Sequelize.JSON, defaultValue: [] },
      is_active: { type: Sequelize.BOOLEAN, defaultValue: true },
      created_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
      updated_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
    });

    // Orders
    await queryInterface.createTable('orders', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      user_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'users', key: 'id' } },
      ticket_product_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'ticket_products', key: 'id' } },
      quantity: { type: Sequelize.INTEGER, defaultValue: 1 },
      total_cents: { type: Sequelize.INTEGER, allowNull: false },
      currency: { type: Sequelize.STRING(3), defaultValue: 'USD' },
      status: { type: Sequelize.ENUM('pending','paid','cancelled','refunded'), defaultValue: 'pending' },
      payment_intent_id: { type: Sequelize.STRING(255), allowNull: true },
      discount_code: { type: Sequelize.STRING(100), allowNull: true },
      discount_amount_cents: { type: Sequelize.INTEGER, defaultValue: 0 },
      qr_code: { type: Sequelize.TEXT, allowNull: true },
      created_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
      updated_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
    });

    // Discount Codes
    await queryInterface.createTable('discount_codes', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      code: { type: Sequelize.STRING(100), allowNull: false, unique: true },
      discount_percent: { type: Sequelize.DECIMAL(5,2), allowNull: true },
      discount_fixed_cents: { type: Sequelize.INTEGER, allowNull: true },
      is_active: { type: Sequelize.BOOLEAN, defaultValue: true },
      max_uses: { type: Sequelize.INTEGER, allowNull: true },
      used_count: { type: Sequelize.INTEGER, defaultValue: 0 },
      valid_from: { type: Sequelize.DATE, allowNull: true },
      valid_until: { type: Sequelize.DATE, allowNull: true },
      created_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
      updated_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
    });

    // Meeting Requests
    await queryInterface.createTable('meeting_requests', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      requester_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'users', key: 'id' } },
      target_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'users', key: 'id' } },
      requester_company_id: { type: Sequelize.UUID, allowNull: true },
      target_company_id: { type: Sequelize.UUID, allowNull: true },
      message: { type: Sequelize.TEXT, allowNull: true },
      proposed_time: { type: Sequelize.STRING(100), allowNull: true },
      meeting_day: { type: Sequelize.INTEGER, allowNull: true },
      meeting_slot: { type: Sequelize.STRING(50), allowNull: true },
      status: { type: Sequelize.ENUM('pending','accepted','declined','cancelled','completed'), defaultValue: 'pending' },
      created_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
      updated_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
    });

    // News Posts
    await queryInterface.createTable('news_posts', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      title: { type: Sequelize.STRING(500), allowNull: false },
      title_ar: { type: Sequelize.STRING(500), allowNull: true },
      slug: { type: Sequelize.STRING(500), allowNull: false, unique: true },
      excerpt: { type: Sequelize.TEXT, allowNull: true },
      content: { type: Sequelize.TEXT('long'), allowNull: true },
      content_ar: { type: Sequelize.TEXT('long'), allowNull: true },
      cover_image_url: { type: Sequelize.TEXT, allowNull: true },
      published: { type: Sequelize.BOOLEAN, defaultValue: false },
      published_at: { type: Sequelize.DATE, allowNull: true },
      author_id: { type: Sequelize.INTEGER, allowNull: true },
      created_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
      updated_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
    });

    // FAQs
    await queryInterface.createTable('faqs', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      question: { type: Sequelize.TEXT, allowNull: false },
      question_ar: { type: Sequelize.TEXT, allowNull: true },
      answer: { type: Sequelize.TEXT, allowNull: false },
      answer_ar: { type: Sequelize.TEXT, allowNull: true },
      category: { type: Sequelize.STRING(100), allowNull: true },
      sort_order: { type: Sequelize.INTEGER, defaultValue: 0 },
      published: { type: Sequelize.BOOLEAN, defaultValue: true },
      created_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
      updated_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
    });

    // Notifications
    await queryInterface.createTable('notifications', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      user_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'users', key: 'id' }, onDelete: 'CASCADE' },
      title: { type: Sequelize.STRING(300), allowNull: false },
      body: { type: Sequelize.TEXT, allowNull: true },
      type: { type: Sequelize.STRING(50), allowNull: true },
      link: { type: Sequelize.TEXT, allowNull: true },
      read: { type: Sequelize.BOOLEAN, defaultValue: false },
      data: { type: Sequelize.JSON, defaultValue: {} },
      created_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
    });

    // Media
    await queryInterface.createTable('media', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      file_name: { type: Sequelize.STRING(300), allowNull: false },
      original_name: { type: Sequelize.STRING(300), allowNull: true },
      file_url: { type: Sequelize.TEXT, allowNull: false },
      s3_key: { type: Sequelize.TEXT, allowNull: false },
      file_type: { type: Sequelize.STRING(100), allowNull: true },
      file_size: { type: Sequelize.INTEGER, allowNull: true },
      uploaded_by: { type: Sequelize.INTEGER, allowNull: true },
      created_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
    });

    // Settings
    await queryInterface.createTable('settings', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      key: { type: Sequelize.STRING(200), allowNull: false, unique: true },
      value: { type: Sequelize.TEXT('long'), allowNull: true },
      type: { type: Sequelize.ENUM('string','number','boolean','json'), defaultValue: 'string' },
      group: { type: Sequelize.STRING(100), allowNull: true },
      is_public: { type: Sequelize.BOOLEAN, defaultValue: false },
      updated_by: { type: Sequelize.INTEGER, allowNull: true },
      updated_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
    });

    // Feature Flags
    await queryInterface.createTable('feature_flags', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      name: { type: Sequelize.STRING(200), allowNull: false, unique: true },
      is_enabled: { type: Sequelize.BOOLEAN, defaultValue: false },
      description: { type: Sequelize.TEXT, allowNull: true },
      updated_by: { type: Sequelize.INTEGER, allowNull: true },
      updated_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
    });

    // Activity Logs
    await queryInterface.createTable('activity_logs', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      user_id: { type: Sequelize.INTEGER, allowNull: true },
      admin_id: { type: Sequelize.INTEGER, allowNull: true },
      action: { type: Sequelize.STRING(200), allowNull: false },
      entity_type: { type: Sequelize.STRING(100), allowNull: true },
      entity_id: { type: Sequelize.STRING(100), allowNull: true },
      old_value: { type: Sequelize.JSON, allowNull: true },
      new_value: { type: Sequelize.JSON, allowNull: true },
      ip_address: { type: Sequelize.STRING(45), allowNull: true },
      created_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
    });

    // Email Templates
    await queryInterface.createTable('email_templates', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      name: { type: Sequelize.STRING(200), allowNull: false, unique: true },
      subject: { type: Sequelize.STRING(500), allowNull: false },
      html_body: { type: Sequelize.TEXT('long'), allowNull: false },
      variables: { type: Sequelize.JSON, defaultValue: [] },
      updated_by: { type: Sequelize.INTEGER, allowNull: true },
      updated_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
    });

    // Content Pages
    await queryInterface.createTable('content_pages', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      slug: { type: Sequelize.STRING(300), allowNull: false, unique: true },
      title: { type: Sequelize.STRING(500), allowNull: false },
      title_ar: { type: Sequelize.STRING(500), allowNull: true },
      content: { type: Sequelize.JSON, allowNull: true },
      content_ar: { type: Sequelize.JSON, allowNull: true },
      published: { type: Sequelize.BOOLEAN, defaultValue: true },
      created_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
      updated_at: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
    });

    // Indexes
    await queryInterface.addIndex('users', ['email']);
    await queryInterface.addIndex('users', ['uuid']);
    await queryInterface.addIndex('users', ['role']);
    await queryInterface.addIndex('sessions', ['user_id']);
    await queryInterface.addIndex('sessions', ['token_hash']);
    await queryInterface.addIndex('speakers', ['status']);
    await queryInterface.addIndex('speakers', ['featured']);
    await queryInterface.addIndex('companies', ['type', 'status']);
    await queryInterface.addIndex('orders', ['user_id', 'status']);
    await queryInterface.addIndex('news_posts', ['slug']);
    await queryInterface.addIndex('meeting_requests', ['requester_id', 'target_id', 'status']);
  },

  async down(queryInterface, Sequelize) {
    const tables = [
      'content_pages', 'email_templates', 'activity_logs', 'feature_flags', 'settings',
      'media', 'notifications', 'faqs', 'news_posts', 'meeting_requests', 'discount_codes',
      'orders', 'ticket_products', 'companies', 'session_registrations', 'program_sessions',
      'tracks', 'speakers', 'oauth_accounts', 'email_verifications', 'password_resets',
      'sessions', 'admins', 'users',
    ];
    for (const table of tables) {
      await queryInterface.dropTable(table, { cascade: true }).catch(() => {});
    }
  },
};
