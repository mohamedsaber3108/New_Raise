'use strict';
// Adds the applications table and moves the content to the relaunch:
// new passes, resident prices, sales closed until dates are announced.
// Nothing is deleted: old passes and sample speakers are only switched off.
const { v4: uuid } = require('uuid');

const PASSES = [
  {
    tier: 'student', name: 'Student', name_ar: 'طالب', price_cents: 0, price_local_cents: 30000, resident_only: true,
    features: ['All summit days', 'Career fair', 'Workshops for students', 'Valid student ID at the door'],
    features_ar: ['كل أيام القمة', 'ملتقى التوظيف', 'ورش للطلاب', 'كارنيه جامعي ساري عند الدخول'],
  },
  {
    tier: 'visitor', name: 'Visitor', name_ar: 'زائر', price_cents: 12000, price_local_cents: 120000,
    features: ['All summit days', 'National and startup pavilions', 'Main stage sessions', 'Open networking'],
    features_ar: ['كل أيام القمة', 'أجنحة الدول والشركات الناشئة', 'جلسات المسرح الرئيسي', 'مساحات التعارف المفتوحة'],
  },
  {
    tier: 'business', name: 'Business', name_ar: 'أعمال', price_cents: 39000, price_local_cents: 490000,
    features: ['Everything in Visitor', 'Offer and need profile', 'Booked 15-minute meetings', 'Deal rooms', 'Evenings by the Nile'],
    features_ar: ['كل مزايا تذكرة الزائر', 'ملف بما تقدمه وما تحتاجه', 'لقاءات محجوزة مدتها 15 دقيقة', 'غرف الصفقات', 'أمسيات على النيل'],
  },
];
const FAQS = [
  ['When is the summit?', 'متى تقام القمة؟', 'It runs over four days in Cairo. Dates are published here once they are confirmed. Reserve a pass and we write to you first.', 'أربعة أيام في القاهرة. نعلن المواعيد هنا فور تأكيدها، واحجز مكانك ليصلك الخبر أولاً.'],
  ['Do I pay when I reserve?', 'هل أدفع عند الحجز؟', 'No. A reservation holds the price shown and takes no payment. We send a payment link when sales open.', 'لا. الحجز يثبّت لك السعر المعلن بدون أي دفع، ونرسل رابط الدفع عند فتح البيع.'],
  ['Who gets the resident price?', 'لمن سعر المقيمين؟', 'Egyptians and residents of Egypt. Bring a national ID or residence permit when you collect your badge.', 'للمصريين والمقيمين في مصر. أحضر البطاقة أو الإقامة عند استلام بطاقة الدخول.'],
  ['How do startups and investors take part?', 'كيف تشارك الشركات الناشئة والمستثمرون؟', 'Through a free application. Selected startups and accredited investors receive their pass at no cost.', 'من خلال طلب مجاني. الشركات المختارة والمستثمرون المعتمدون يحصلون على تذكرتهم مجاناً.'],
];

module.exports = {
  async up(q, S) {
    const now = new Date();
    const tables = (await q.showAllTables()).map((t) => (typeof t === 'string' ? t : t.tableName));
    if (!tables.includes('applications')) {
      await q.createTable('applications', {
        id: { type: S.UUID, primaryKey: true },
        ref_code: { type: S.STRING(16), allowNull: false, unique: true },
        type: { type: S.STRING(40), allowNull: false },
        status: { type: S.STRING(20), allowNull: false, defaultValue: 'new' },
        full_name: { type: S.STRING(200), allowNull: true },
        email: { type: S.STRING(255), allowNull: false },
        phone: { type: S.STRING(40), allowNull: true },
        organisation: { type: S.STRING(300), allowNull: true },
        country: { type: S.STRING(100), allowNull: true },
        language: { type: S.STRING(2), defaultValue: 'en' },
        answers: { type: S.JSON, allowNull: true },
        admin_notes: { type: S.TEXT, allowNull: true },
        consent_at: { type: S.DATE, allowNull: false },
        created_at: { type: S.DATE, defaultValue: S.NOW },
        updated_at: { type: S.DATE, defaultValue: S.NOW },
      }, { charset: 'utf8mb4', collate: 'utf8mb4_unicode_ci' });
      for (const f of ['type', 'status', 'email']) await q.addIndex('applications', [f]);
    }

    const cols = await q.describeTable('ticket_products');
    await q.changeColumn('ticket_products', 'tier', { type: S.STRING(40), allowNull: true });
    if (!cols.price_local_cents) await q.addColumn('ticket_products', 'price_local_cents', { type: S.INTEGER, allowNull: true });
    if (!cols.features_ar) await q.addColumn('ticket_products', 'features_ar', { type: S.JSON, allowNull: true });

    await q.bulkUpdate('ticket_products', { is_active: false }, { tier: ['explorer', 'professional', 'investor', 'startup'] });
    await q.bulkInsert('ticket_products', PASSES.map(({ resident_only, ...p }) => ({
      ...p, id: uuid(), currency: 'USD', sold_count: 0, is_active: true,
      features: JSON.stringify(p.features), features_ar: JSON.stringify(p.features_ar), created_at: now, updated_at: now,
    })));

    // Sample people from the first version must not appear as confirmed speakers.
    for (const [name, company] of [['Ahmed Al-Rashid', 'Cairo Ventures'], ['Sarah Chen', 'TechScale Africa'], ['Omar Hassan', 'MENA Accelerator']]) {
      await q.bulkUpdate('speakers', { status: 'inactive' }, { name, company });
    }

    const settings = {
      site_name: 'RAISEE.EG', site_tagline: 'More than a summit. An experience.',
      event_date: '', event_location: 'Cairo, Egypt', event_days: '4',
    };
    for (const [key, value] of Object.entries(settings)) {
      await q.sequelize.query(
        'INSERT INTO settings (`key`, `value`, `type`, `group`, is_public, updated_at) VALUES (?, ?, ?, ?, 1, ?) ON DUPLICATE KEY UPDATE `value` = VALUES(`value`), updated_at = VALUES(updated_at)',
        { replacements: [key, value, key === 'event_days' ? 'number' : 'string', key.startsWith('event') ? 'event' : 'general', now] });
    }
    for (const [name, on, description] of [
      ['ticket_sales', 0, 'Take card payments. Off = visitors reserve without paying'],
      ['startup_applications', 1, 'Open or close startup applications'],
    ]) {
      await q.sequelize.query(
        'INSERT INTO feature_flags (name, is_enabled, description, updated_at) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE is_enabled = VALUES(is_enabled), description = VALUES(description), updated_at = VALUES(updated_at)',
        { replacements: [name, on, description, now] });
    }

    await q.bulkUpdate('faqs', { published: false }, { published: true });
    await q.bulkInsert('faqs', FAQS.map(([question, question_ar, answer, answer_ar], i) => ({
      id: uuid(), question, question_ar, answer, answer_ar, category: 'general', sort_order: i + 1, published: true, created_at: now, updated_at: now,
    })));
  },

  async down(q) {
    // Applications hold people's data, so undoing the migration keeps that table.
    await q.bulkUpdate('ticket_products', { is_active: false }, { tier: ['student', 'visitor', 'business'] });
    await q.bulkUpdate('ticket_products', { is_active: true }, { tier: ['explorer', 'professional', 'investor', 'startup'] });
    await q.bulkDelete('faqs', { question: FAQS.map((f) => f[0]) });
  },
};
