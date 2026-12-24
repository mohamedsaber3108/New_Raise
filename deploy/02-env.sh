#!/usr/bin/env bash
set -euo pipefail
DRY_RUN=0
[[ "${1:-}" == "--dry-run" ]] && DRY_RUN=1
run() { printf '+ %q ' "$@"; printf '\n'; (( DRY_RUN )) || "$@"; }
ENV=/var/www/raisee/shared/.env
if [[ -e "$ENV" ]]; then echo "STOP: $ENV already exists; review it first" >&2; exit 1; fi
if (( DRY_RUN )); then echo "would create $ENV with mode 600"; exit 0; fi
read -r -p 'APP_URL: ' APP_URL
read -r -p 'ADMIN_EMAIL: ' ADMIN_EMAIL
read -r -s -p 'ADMIN_PASSWORD: ' ADMIN_PASSWORD; printf '\n'
read -r -s -p 'DB_PASSWORD: ' DB_PASSWORD; printf '\n'
JWT_ACCESS_SECRET=$(openssl rand -hex 32)
JWT_REFRESH_SECRET=$(openssl rand -hex 32)
ADMIN_JWT_SECRET=$(openssl rand -hex 32)
sudo install -o raisee -g raisee -m 0600 /dev/null "$ENV"
sudo tee "$ENV" >/dev/null <<EOF
NODE_ENV=production
PORT=3210
APP_URL=$APP_URL
FRONTEND_URL=$APP_URL
CORS_ORIGINS=$APP_URL
BRAND_NAME=RAISEE.EG
BRAND_EMAIL=$ADMIN_EMAIL
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=raisee_db
DB_USER=raisee_user
DB_PASSWORD=$DB_PASSWORD
DB_SSL=false
JWT_ACCESS_SECRET=$JWT_ACCESS_SECRET
JWT_REFRESH_SECRET=$JWT_REFRESH_SECRET
ADMIN_JWT_SECRET=$ADMIN_JWT_SECRET
ADMIN_EMAIL=$ADMIN_EMAIL
ADMIN_PASSWORD=$ADMIN_PASSWORD
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
REDIS_DB=7
REDIS_PREFIX=raisee
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PUBLISHABLE_KEY=
EOF
sudo chown raisee:raisee "$ENV"
unset ADMIN_PASSWORD DB_PASSWORD JWT_ACCESS_SECRET JWT_REFRESH_SECRET ADMIN_JWT_SECRET
printf 'created %s with mode 600\n' "$ENV"
