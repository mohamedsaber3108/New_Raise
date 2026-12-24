#!/bin/bash
# deploy/rollback.sh
set -e
APP_DIR="/var/www/raise"
cd ${APP_DIR}

echo "Last 5 commits:"
git log --oneline -5

echo ""
read -p "Enter commit hash to rollback to: " COMMIT_HASH

git checkout ${COMMIT_HASH}

cd ${APP_DIR}/backend
npm install --production

cd ${APP_DIR}/frontend
npm install && npm run build
cp -r dist/* /var/www/html/

pm2 reload raise-api
nginx -t && systemctl reload nginx

echo "✓ Rolled back to ${COMMIT_HASH}"
