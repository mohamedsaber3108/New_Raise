// Turns off the demo accounts whose passwords were published in the old README.
// Touches only those exact e-mails, and only if the published password still works.
require('dotenv').config();
const bcrypt = require('bcrypt');
const { sequelize } = require('../src/config/database');
const { Admin, User } = require('../src/models');

const OLD = [
  [Admin, 'superadmin@gmail.com', 'SuperAdmin@2025!'], [Admin, 'admin@gmail.com', 'Admin@2025!'],
  [Admin, 'moderator@gmail.com', 'Moderator@2025!'], [Admin, 'superadmin@raise.com', 'Admin@RAISE2024!'],
  [User, 'user@gmail.com', 'User@2025!'], [User, 'demo@raise.com', 'Demo@12345!'],
];
(async () => {
  const others = await Admin.count({ where: { is_active: true, role: 'super_admin', email: { [require('sequelize').Op.notIn]: OLD.map((o) => o[1]) } } });
  if (!others) { console.error('Stopped: create your own super admin first (npm run db:seed).'); process.exit(1); }
  for (const [Model, email, password] of OLD) {
    const row = await Model.findOne({ where: { email } });
    if (row?.password_hash && await bcrypt.compare(password, row.password_hash)) {
      await row.update(Model === Admin ? { is_active: false } : { status: 'inactive' });
      console.log(`Disabled ${email}`);
    }
  }
  await sequelize.close();
})().catch((e) => { console.error(e.message); process.exit(1); });
