#!/bin/bash
# deploy/ec2-setup.sh
# RAISE Experience Hub — Full EC2 bootstrap
# Usage: sudo bash ec2-setup.sh
# EC2: Ubuntu 22.04 LTS — 34.228.69.89
set -euo pipefail

REPO_URL="https://github.com/YOUR_USERNAME/raise-experience-hub.git"
APP_DIR="/var/www/raise"
NODE_VERSION="20"

echo "========================================"
echo "  RAISE Experience Hub — EC2 Bootstrap"
echo "========================================"

# ── System update ────────────────────────────────────────────────────────────
apt update -y && apt upgrade -y
apt install -y git curl wget build-essential nginx certbot python3-certbot-nginx \
  redis-server ufw fail2ban mysql-client unzip

# ── Node.js v20 via NodeSource ────────────────────────────────────────────────
curl -fsSL https://deb.nodesource.com/setup_${NODE_VERSION}.x | bash -
apt install -y nodejs
echo "Node: $(node --version)  npm: $(npm --version)"

# ── PM2 ──────────────────────────────────────────────────────────────────────
npm install -g pm2

# ── UFW Firewall ─────────────────────────────────────────────────────────────
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp    # SSH
ufw allow 80/tcp    # HTTP  
ufw allow 443/tcp   # HTTPS
ufw --force enable
ufw status

# ── Redis (localhost only) ────────────────────────────────────────────────────
sed -i 's/^bind .*/bind 127.0.0.1/' /etc/redis/redis.conf
# Uncomment requirepass line if you want a Redis password (edit after setup)
systemctl restart redis-server
systemctl enable redis-server
echo "Redis: $(redis-cli ping)"

# ── Application directory ────────────────────────────────────────────────────
mkdir -p ${APP_DIR}
chown -R ubuntu:ubuntu ${APP_DIR}

# ── Clone repo ────────────────────────────────────────────────────────────────
if [ -d "${APP_DIR}/.git" ]; then
  echo "Repo already cloned — pulling latest..."
  cd ${APP_DIR} && sudo -u ubuntu git pull origin main
else
  echo "Cloning repo..."
  sudo -u ubuntu git clone ${REPO_URL} ${APP_DIR}
fi

# ── Backend dependencies ──────────────────────────────────────────────────────
cd ${APP_DIR}/backend
sudo -u ubuntu npm install --production

# ── Nginx configuration (requires domain later — set placeholder) ─────────────
cp ${APP_DIR}/deploy/nginx.conf /etc/nginx/sites-available/raise
ln -sf /etc/nginx/sites-available/raise /etc/nginx/sites-enabled/raise
rm -f /etc/nginx/sites-enabled/default

# Skip nginx test for now (YOUR_DOMAIN not yet replaced — done in Step 9)
echo "Nginx config installed — configure domain in Step 9"

# ── Log directory ─────────────────────────────────────────────────────────────
mkdir -p ${APP_DIR}/backend/logs
chown -R ubuntu:ubuntu ${APP_DIR}/backend/logs

# ── fail2ban ─────────────────────────────────────────────────────────────────
systemctl enable fail2ban
systemctl start fail2ban

# ── Nginx web root ────────────────────────────────────────────────────────────
mkdir -p /var/www/html
chown -R ubuntu:ubuntu /var/www/html

echo ""
echo "========================================"
echo "  Bootstrap Complete!"
echo ""
echo "  NEXT STEPS (in order):"
echo "  4.  mysql -h RDS_ENDPOINT -u admin -p < ${APP_DIR}/deploy/rds-init.sql"
echo "  5.  cd ${APP_DIR} && bash deploy/create-env.sh"
echo "  6.  cd ${APP_DIR}/backend && npm run db:migrate && npm run db:seed"
echo "  7.  cd ${APP_DIR}/frontend && npm install && npm run build"
echo "      sudo cp -r dist/* /var/www/html/"
echo "  8.  pm2 start ${APP_DIR}/deploy/pm2.config.js && pm2 save && pm2 startup"
echo "  9.  sudo sed -i 's/YOUR_DOMAIN/yourdomain.com/g' /etc/nginx/sites-available/raise"
echo "      sudo nginx -t && sudo systemctl reload nginx"
echo "  10. sudo bash ${APP_DIR}/deploy/ssl-setup.sh"
echo "========================================"
