'use strict';

// The event was renamed. Only touches the row if it still holds the old default.
const rename = (q, from, to) =>
  q.sequelize.query("UPDATE settings SET `value` = ? WHERE `key` = 'site_name' AND `value` = ?", { replacements: [to, from] });

module.exports = {
  up: (q) => rename(q, 'RAISEE.EG', 'RAISE DOWN'),
  down: (q) => rename(q, 'RAISE DOWN', 'RAISEE.EG'),
};
