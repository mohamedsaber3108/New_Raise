// Single source of truth for the event name on the backend.
// Change BRAND_NAME / BRAND_EMAIL in .env — never hard-code the name elsewhere.
module.exports = {
  name: process.env.BRAND_NAME || 'RAISE DOWN',
  email: process.env.BRAND_EMAIL || 'partnerships@raise.usamif.com',
  color: '#F69443',
};
