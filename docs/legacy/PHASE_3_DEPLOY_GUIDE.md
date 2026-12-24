> **Legacy document (old RAISE project).** Kept for history only. Do not use it for deployment: use `deploy/DEPLOY.md`. Credentials mentioned here were redacted and must never be reused.

# RAISE Experience Hub — Phase 3: Go Live on AWS
**Server:** EC2 Ubuntu 22.04 — `34.228.69.89`
**Stack:** Node.js v20 + MySQL (RDS) + Redis (EC2) + Nginx + PM2 + Let's Encrypt

---

## Before You Start — Checklist

Have these ready:
- [ ] Your domain name (from Hostinger, pointed A-record → `34.228.69.89`)
- [ ] AWS RDS MySQL 8 endpoint
- [ ] RDS password
- [ ] AWS IAM key pair (for S3 + SES)
- [ ] Stripe secret key + publishable key (from dashboard.stripe.com)
- [ ] GitHub/Google OAuth credentials (optional, can add later)
- [ ] Your code pushed to a GitHub repo

---

## STEP 1 — Push Code to GitHub

On your local machine:

```bash
# If you haven't already, init a git repo
cd raise-project
git init
git add .
git commit -m "Initial commit — Phase 1 + 2"
git remote add origin https://github.com/YOUR_USERNAME/raise-experience-hub.git
git push -u origin main
```

---

## STEP 2 — SSH Into Your EC2 Server

```bash
ssh -i your-key.pem ubuntu@34.228.69.89
```

---

## STEP 3 — Run the Bootstrap Script (One Time Only)

```bash
# Download and edit the setup script
wget https://raw.githubusercontent.com/YOUR_USERNAME/raise-experience-hub/main/deploy/ec2-setup.sh
nano ec2-setup.sh
# → Change REPO_URL to your GitHub repo URL
# → Save and exit

sudo bash ec2-setup.sh
```

This installs: Node.js v20, PM2, Nginx, Redis, UFW firewall, fail2ban, clones your repo, builds frontend, starts the app.

**Expected output at the end:**
```
✓ Setup Complete!
  Backend: http://34.228.69.89:3000
  Frontend: http://34.228.69.89
  Next: Copy .env, run rds-init.sql, run ssl-setup.sh
```

---

## STEP 4 — Initialize the RDS Database

Connect to your RDS instance from the EC2 server:

```bash
# Install MySQL client if not present
sudo apt install -y mysql-client

# Connect to RDS (replace endpoint + password)
mysql -h YOUR_RDS_ENDPOINT -u admin -p < /var/www/raise/deploy/rds-init.sql
```

This creates the `raise_db` database, the `raise_user` account, and grants permissions.

---

## STEP 5 — Configure Environment Variables

```bash
cd /var/www/raise
bash deploy/create-env.sh
```

This will ask you for all secrets interactively and write:
- `/var/www/raise/backend/.env` (backend secrets)
- `/var/www/raise/frontend/.env` (Vite env for frontend build)

> **Security:** The .env file is created with `chmod 600` — only the ubuntu user can read it.

---

## STEP 6 — Run Database Migrations + Seed

```bash
cd /var/www/raise/backend
npm run db:migrate    # Creates all 24 tables
npm run db:seed       # Seeds super admin + ticket products + sample data
```

**Seeded credentials:**
- Admin Panel: `superadmin@raise.com` / `[REDACTED - rotate before deployment]`
- Demo User: `demo@raise.com` / `[REDACTED - rotate before deployment]`

> Change the super admin password after first login!

---

## STEP 7 — Rebuild Frontend with Production API URL

```bash
cd /var/www/raise/frontend
npm install
npm run build

# Copy to nginx web root
sudo cp -r dist/* /var/www/html/
```

---

## STEP 8 — Start the Backend

```bash
pm2 start /var/www/raise/deploy/pm2.config.js
pm2 save
pm2 startup   # Follow the printed command to enable auto-start on reboot
```

**Verify it's running:**
```bash
pm2 status
curl http://localhost:3000/health
# Expected: {"status":"ok","uptime":...}
```

---

## STEP 9 — Configure Nginx

```bash
# Replace YOUR_DOMAIN in nginx.conf
sudo sed -i 's/YOUR_DOMAIN/yourdomain.com/g' /etc/nginx/sites-available/raise

# Test config
sudo nginx -t

# If test passes, reload
sudo systemctl reload nginx
```

**Verify:**
```bash
curl http://34.228.69.89/health
# Should return backend health JSON
```

---

## STEP 10 — Set Up SSL (Let's Encrypt)

> Your domain A-record must already point to `34.228.69.89` and DNS must be propagated.

```bash
# Check DNS is pointing correctly
dig yourdomain.com +short
# Should output: 34.228.69.89

# Run SSL setup
sudo bash /var/www/raise/deploy/ssl-setup.sh
# When prompted, enter your domain and email
```

This installs Certbot, gets a free Let's Encrypt certificate, configures Nginx for HTTPS, and sets up auto-renewal cron.

---

## STEP 11 — Set Up Stripe Webhook

1. Go to [dashboard.stripe.com/webhooks](https://dashboard.stripe.com/webhooks)
2. Click **Add endpoint**
3. URL: `https://yourdomain.com/api/v1/stripe/webhook`
4. Events to listen: `payment_intent.succeeded`, `payment_intent.payment_failed`, `charge.refunded`
5. Copy the **Signing secret** (`whsec_...`)
6. Update your `.env`:
   ```bash
   nano /var/www/raise/backend/.env
   # Update: STRIPE_WEBHOOK_SECRET=whsec_your_actual_secret
   ```
7. Reload PM2:
   ```bash
   pm2 reload raise-api
   ```

---

## STEP 12 — Verify Everything is Working

```bash
# 1. Backend health
curl https://yourdomain.com/health

# 2. API responding
curl https://yourdomain.com/api/v1/speakers

# 3. Swagger docs
# Open in browser: https://yourdomain.com/api/docs

# 4. Frontend loading
# Open in browser: https://yourdomain.com

# 5. Admin panel
# Open in browser: https://yourdomain.com/admin/login
# Login: superadmin@raise.com / [REDACTED - rotate before deployment]

# 6. PM2 status
pm2 status
pm2 logs raise-api --lines 50
```

---

## Daily Operations

### Deploy new code
```bash
cd /var/www/raise
bash deploy/deploy.sh
```

### Rollback to previous version
```bash
bash deploy/rollback.sh
```

### View backend logs
```bash
pm2 logs raise-api
# or
tail -f /var/www/raise/backend/logs/pm2-error.log
```

### Restart backend
```bash
pm2 restart raise-api
```

### Reload nginx
```bash
sudo nginx -t && sudo systemctl reload nginx
```

### Check Redis
```bash
redis-cli ping
# Expected: PONG
```

### Check disk space
```bash
df -h
```

---

## Troubleshooting

| Problem | Command to run |
|---|---|
| Frontend shows blank page | `pm2 logs raise-api --lines 100` |
| API returns 502 | `pm2 status` — backend may have crashed, run `pm2 restart raise-api` |
| SSL cert expired | `sudo certbot renew` |
| DB connection refused | Check RDS security group allows port 3306 from EC2's private IP |
| Stripe webhook fails | Check webhook signing secret in `.env` matches Stripe dashboard |
| Redis connection error | `sudo systemctl restart redis-server` |

---

## AWS Security Group Rules Required

Make sure your EC2 Security Group allows:

| Type | Port | Source |
|---|---|---|
| SSH | 22 | Your IP only |
| HTTP | 80 | 0.0.0.0/0 |
| HTTPS | 443 | 0.0.0.0/0 |

Make sure your RDS Security Group allows:

| Type | Port | Source |
|---|---|---|
| MySQL/Aurora | 3306 | EC2 Security Group ID (or EC2 private IP) |

---

## Architecture Overview

```
Internet
   │
   ▼
Nginx (443/HTTPS)
   ├── /api/* → Node.js :3000 (PM2 cluster)
   ├── /socket.io/ → Node.js :3000 (WebSocket)
   └── /* → /var/www/html (React SPA)

Node.js Backend
   ├── MySQL (AWS RDS — private subnet)
   ├── Redis (localhost :6379)
   ├── S3 (file uploads)
   └── SES (transactional email)
```

---

## URLs After Go-Live

| URL | Purpose |
|---|---|
| `https://yourdomain.com` | Public website |
| `https://yourdomain.com/auth` | User login/register |
| `https://yourdomain.com/admin/login` | Admin panel login |
| `https://yourdomain.com/api/docs` | API documentation (Swagger) |
| `https://yourdomain.com/health` | Backend health check |
| `https://yourdomain.com/api/v1/speakers` | Example API endpoint |
