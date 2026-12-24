// backend/seeders/20240101000001-seed-initial-data.js
'use strict';
const bcrypt = require('bcrypt');

const BCRYPT_ROUNDS = 12;

module.exports = {
  async up(queryInterface) {
    const now = new Date();

    // ─── FIRST ADMIN ─────────────────────────────────────────────────────────
    // Taken from .env. The old seed shipped three admins with public passwords.
    const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12) {
      throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (12+ characters) in .env before seeding.');
    }
    await queryInterface.bulkInsert('admins', [{
      email: ADMIN_EMAIL.trim().toLowerCase(),
      password_hash: await bcrypt.hash(ADMIN_PASSWORD, BCRYPT_ROUNDS),
      name: 'Super Admin', role: 'super_admin', permissions: JSON.stringify({}),
      totp_enabled: false, is_active: true, created_at: now, updated_at: now,
    }]);

    // Tickets, settings, flags and FAQ come from the 20261224 migration, so new
    // and existing databases end up with the same content.
  },

  async down(queryInterface) {
    if (process.env.ADMIN_EMAIL) {
      await queryInterface.bulkDelete('admins', { email: process.env.ADMIN_EMAIL.trim().toLowerCase() }, {});
    }
  },
};
