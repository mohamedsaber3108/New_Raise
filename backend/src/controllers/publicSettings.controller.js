// backend/src/controllers/publicSettings.controller.js
// Exposes only public settings and feature flags to the frontend.
// Used by the React app on load to configure itself dynamically
// (event date, site name, social links, which features are enabled, etc.)

const { Setting, FeatureFlag } = require('../models');
const ApiResponse = require('../utils/ApiResponse');

// GET /settings/public
// Returns all settings where is_public = true, cast to their proper type.
const getPublicSettings = async (req, res, next) => {
  try {
    const settings = await Setting.findAll({
      where: { is_public: true },
      attributes: ['key', 'value', 'type', 'group'],
      order: [['group', 'ASC'], ['key', 'ASC']],
    });

    // Cast values to their declared types for easy frontend consumption
    const parsed = {};
    for (const s of settings) {
      try {
        switch (s.type) {
          case 'boolean':
            parsed[s.key] = s.value === 'true' || s.value === '1';
            break;
          case 'number':
            parsed[s.key] = parseFloat(s.value);
            break;
          case 'json':
            parsed[s.key] = JSON.parse(s.value);
            break;
          default:
            parsed[s.key] = s.value;
        }
      } catch {
        parsed[s.key] = s.value; // fallback to raw string if parse fails
      }
    }

    // Also return feature flags as a separate block
    const flags = await FeatureFlag.findAll({
      where: { is_enabled: true },
      attributes: ['name'],
    });

    const enabledFlags = flags.map(f => f.name);

    return ApiResponse.success(res, {
      settings: parsed,
      features: enabledFlags,
    });
  } catch (err) { next(err); }
};

module.exports = { getPublicSettings };
