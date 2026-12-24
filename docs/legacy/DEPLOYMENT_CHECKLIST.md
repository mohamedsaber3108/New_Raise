> **Legacy document (old RAISE project).** Kept for history only. Do not use it for deployment: use `deploy/DEPLOY.md`. Credentials mentioned here were redacted and must never be reused.

# RAISE Experience Hub — Deployment Checklist

Use this checklist every time you deploy to EC2. Work top to bottom. Do not skip steps.

---

## Pre-Deploy (run locally before pushing)

- [ ] All tests passing: `cd backend && npm test`
- [ ] No TypeScript errors: `cd frontend && npm run build`
- [ ] Zero console.log in backend/src: `grep -rn "console.log" backend/src/`
- [ ] Zero Supabase traces: `grep -r "supabase" . --include="*.ts" --include="*.tsx" --include="*.js"`
- [ ] `.env` is NOT committed: `git status | grep .env` → must be empty
- [ ] Version bumped in `package.json` if needed
- [ ] `git push origin main`

---

## First-Time Server Setup (EC2 — run once)

```bash
# 1. Bootstrap the server
sudo bash deploy/ec2-setup.sh

# 2. Create the database and user on RDS
mysql -h $RDS_ENDPOINT -u admin -p < deploy/rds-init.sql

# 3. Create .env files interactively
bash deploy/create-env.sh

# 4. Run migrations and seed
cd backend
npm install
npx sequelize-cli db:migrate
npx sequelize-cli db:seed:all

# 5. Build frontend
cd ../frontend
npm install
npm run build
sudo cp -r dist/* /var/www/html/

# 6. Start with PM2
cd ..
pm2 start deploy/pm2.config.js
pm2 save
pm2 startup

# 7. Configure Nginx
sudo sed -i 's/YOUR_DOMAIN/yourdomain.com/g' /etc/nginx/sites-available/raise
sudo nginx -t && sudo systemctl reload nginx

# 8. SSL
sudo bash deploy/ssl-setup.sh

# 9. Register Stripe webhook
# Go to https://dashboard.stripe.com/webhooks
# Add endpoint: https://yourdomain.com/api/v1/stripe/webhook
# Events: payment_intent.succeeded, payment_intent.payment_failed, charge.refunded
# Copy webhook secret → update STRIPE_WEBHOOK_SECRET in backend/.env → pm2 restart all
```

---

## Zero-Downtime Deploy (every subsequent push)

```bash
ssh ubuntu@34.228.69.89
cd /var/www/raise
bash deploy/deploy.sh
```

The deploy script does: `git pull → npm install → db:migrate → build frontend → pm2 reload → nginx reload`

---

## Rollback

```bash
ssh ubuntu@34.228.69.89
cd /var/www/raise
bash deploy/rollback.sh
```

---

## Post-Deploy Verification

Run these after every deploy:

```bash
# Health check
curl https://yourdomain.com/health

# API docs
curl -o /dev/null -w "%{http_code}" https://yourdomain.com/api/docs
# Expected: 200

# Auth smoke test
curl -s -X POST https://yourdomain.com/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@gmail.com","password":"[REDACTED - rotate before deployment]"}' | python3 -m json.tool
# Expected: HTTP 200 + accessToken

# Admin smoke test
curl -s -X POST https://yourdomain.com/api/v1/admin/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@gmail.com","password":"[REDACTED - rotate before deployment]"}' | python3 -m json.tool
# Expected: HTTP 200 + token

# PM2 status
pm2 status
# Expected: all processes "online"

# Nginx status
sudo nginx -t && sudo systemctl status nginx
```

---

## Test Accounts (after seeding)

| Role        | Email                | Password          |
|-------------|----------------------|-------------------|
| Super Admin | superadmin@gmail.com | [REDACTED - rotate before deployment]  |
| Admin       | admin@gmail.com      | [REDACTED - rotate before deployment]       |
| Moderator   | moderator@gmail.com  | Moderator@2025!   |
| User        | user@gmail.com       | [REDACTED - rotate before deployment]        |

> Change all passwords immediately after first login in production.

---

## Monitoring

```bash
# Live PM2 logs
pm2 logs raise-api

# Error logs only
pm2 logs raise-api --err

# Nginx access logs
sudo tail -f /var/log/nginx/access.log

# Redis health
redis-cli ping
redis-cli info memory | grep used_memory_human
```

---

## AWS Security Group Requirements

| Port | Protocol | Source         | Purpose              |
|------|----------|----------------|----------------------|
| 22   | TCP      | Your IP only   | SSH access           |
| 80   | TCP      | 0.0.0.0/0      | HTTP (redirect HTTPS)|
| 443  | TCP      | 0.0.0.0/0      | HTTPS                |
| 3306 | TCP      | EC2 SG only    | MySQL/RDS            |
| 6379 | TCP      | localhost only | Redis                |

---

## Environment Variables Reference

See `backend/.env.example` for the complete list with descriptions.

Critical variables that must be set before first startup:
- `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`
- `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `ADMIN_JWT_SECRET` (min 32 chars each)
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`
- `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_S3_BUCKET`
- `FRONTEND_URL` (your production domain)

Generate secure JWT secrets with:
```bash
openssl rand -base64 48
```
