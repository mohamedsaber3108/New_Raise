#!/bin/bash
# deploy/deploy.sh — One-command zero-downtime deploy
set -e
APP_DIR="/var/www/raise"

echo "→ Pulling latest code..."
cd ${APP_DIR}
git pull origin main

echo "→ Installing backend dependencies..."
cd ${APP_DIR}/backend
npm install --production

echo "→ Running migrations..."
npm run db:migrate

echo "→ Building frontend..."
cd ${APP_DIR}/frontend
npm install
npm run build
cp -r dist/* /var/www/html/

echo "→ Reloading PM2 (zero downtime)..."
pm2 reload raise-api

echo "→ Reloading Nginx..."
nginx -t && systemctl reload nginx

echo "✓ Deploy complete!"
