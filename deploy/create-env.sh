#!/bin/bash
# deploy/create-env.sh
# Run this on the server to interactively create your .env file.
# Usage: bash create-env.sh
# It will prompt for secrets and write /var/www/raise/backend/.env

APP_DIR="/var/www/raise"
ENV_FILE="${APP_DIR}/backend/.env"

echo ""
echo "============================================"
echo "  RAISE — Production .env Setup"
echo "============================================"
echo ""

read -p "Your domain (e.g. raise2026.com): " DOMAIN
read -p "RDS endpoint (e.g. raise-db.xxxx.rds.amazonaws.com): " DB_HOST
read -p "RDS DB name [raise_db]: " DB_NAME
DB_NAME=${DB_NAME:-raise_db}
read -p "RDS DB user [raise_user]: " DB_USER
DB_USER=${DB_USER:-raise_user}
read -s -p "RDS DB password: " DB_PASSWORD; echo ""
read -s -p "Redis password (leave blank if none): " REDIS_PASSWORD; echo ""
read -s -p "Stripe SECRET key (sk_live_...): " STRIPE_SECRET; echo ""
read -s -p "Stripe WEBHOOK secret (whsec_...): " STRIPE_WEBHOOK; echo ""
read -p "Stripe PUBLISHABLE key (pk_live_...): " STRIPE_PK
read -p "AWS region [us-east-1]: " AWS_REGION
AWS_REGION=${AWS_REGION:-us-east-1}
read -p "AWS Access Key ID: " AWS_KEY
read -s -p "AWS Secret Access Key: " AWS_SECRET; echo ""
read -p "S3 Bucket name [raise-experience-hub]: " S3_BUCKET
S3_BUCKET=${S3_BUCKET:-raise-experience-hub}
read -p "SES From email (noreply@${DOMAIN}): " SES_FROM
SES_FROM=${SES_FROM:-noreply@${DOMAIN}}
read -p "Google OAuth Client ID (or press enter to skip): " GOOGLE_ID
read -s -p "Google OAuth Client Secret: " GOOGLE_SECRET; echo ""
read -p "GitHub OAuth Client ID (or press enter to skip): " GITHUB_ID
read -s -p "GitHub OAuth Client Secret: " GITHUB_SECRET; echo ""

# Generate random JWT secrets
JWT_ACCESS=$(openssl rand -hex 32)
JWT_REFRESH=$(openssl rand -hex 32)
ADMIN_JWT=$(openssl rand -hex 32)

cat > "${ENV_FILE}" << ENV
# =============================================
# RAISE Experience Hub — Production Environment
# Generated: $(date)
# =============================================

NODE_ENV=production
PORT=3000
APP_URL=https://${DOMAIN}
FRONTEND_URL=https://${DOMAIN}

# Database (AWS RDS MySQL 8)
DB_HOST=${DB_HOST}
DB_PORT=3306
DB_NAME=${DB_NAME}
DB_USER=${DB_USER}
DB_PASSWORD=${DB_PASSWORD}

# JWT (auto-generated)
JWT_ACCESS_SECRET=${JWT_ACCESS}
JWT_REFRESH_SECRET=${JWT_REFRESH}
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d
ADMIN_JWT_SECRET=${ADMIN_JWT}
ADMIN_JWT_EXPIRES=2h

# OAuth 2.0
GOOGLE_CLIENT_ID=${GOOGLE_ID}
GOOGLE_CLIENT_SECRET=${GOOGLE_SECRET}
GITHUB_CLIENT_ID=${GITHUB_ID}
GITHUB_CLIENT_SECRET=${GITHUB_SECRET}
FACEBOOK_APP_ID=
FACEBOOK_APP_SECRET=

# AWS
AWS_REGION=${AWS_REGION}
AWS_ACCESS_KEY_ID=${AWS_KEY}
AWS_SECRET_ACCESS_KEY=${AWS_SECRET}
AWS_S3_BUCKET=${S3_BUCKET}
AWS_S3_BUCKET_PRIVATE=${S3_BUCKET}-private
AWS_SES_FROM=${SES_FROM}

# Redis (local)
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
REDIS_PASSWORD=${REDIS_PASSWORD}

# Email SMTP fallback
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=

# Security
BCRYPT_ROUNDS=12
CORS_ORIGINS=https://${DOMAIN},https://www.${DOMAIN}

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
AUTH_RATE_LIMIT_MAX=10

# File Upload
MAX_FILE_SIZE_MB=10

# Stripe
STRIPE_SECRET_KEY=${STRIPE_SECRET}
STRIPE_WEBHOOK_SECRET=${STRIPE_WEBHOOK}
STRIPE_PUBLISHABLE_KEY=${STRIPE_PK}
ENV

chmod 600 "${ENV_FILE}"
echo ""
echo "✅ .env written to ${ENV_FILE}"
echo "   JWT secrets were auto-generated."

# Also write frontend .env
cat > "${APP_DIR}/frontend/.env" << FENV
VITE_API_URL=https://${DOMAIN}/api/v1
VITE_STRIPE_PUBLISHABLE_KEY=${STRIPE_PK}
FENV

echo "✅ frontend/.env written to ${APP_DIR}/frontend/.env"
echo ""
echo "Next steps:"
echo "  1. cd ${APP_DIR}/backend && npm run db:migrate && npm run db:seed"
echo "  2. pm2 start ${APP_DIR}/deploy/pm2.config.js"
echo "  3. pm2 save && pm2 startup"
