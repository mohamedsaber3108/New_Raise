// deploy/pm2.config.js
module.exports = {
  apps: [{
    name: 'raise-api',
    script: './backend/server.js',
    cwd: '/var/www/raise',
    instances: 'max',
    exec_mode: 'cluster',
    max_memory_restart: '500M',
    error_file: './backend/logs/pm2-error.log',
    out_file: './backend/logs/pm2-out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss',
    autorestart: true,
    watch: false,
    env: {
      NODE_ENV: 'production',
      PORT: 3000,
    },
  }],
};
