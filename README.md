# RAISE Experience Hub

Bilingual (EN/AR) startup & investor conference platform — full-stack production application built with Node.js, React, MySQL on AWS.

---

## Quick Start

```bash
# 1. Clone repo
git clone <your-repo-url> && cd raise-project

# 2. Backend setup
cd backend
cp .env.example .env
# Fill in .env values (DB, JWT secrets, AWS, Stripe)
npm install
npx sequelize-cli db:migrate
npx sequelize-cli db:seed:all

# 3. Start backend
node src/server.js
# ✓ Server running on port 3000
# ✓ Database connected (MySQL)
# ✓ Redis connected

# 4. Frontend setup (separate terminal)
cd ../frontend
cp .env.example .env
# Set VITE_API_URL=http://localhost:3000/api/v1
npm install
npm run dev
# ✓ VITE ready at http://localhost:5173

# 5. Open http://localhost:5173
```

---

## Test Accounts

| Role        | Email                    | Password          |
|-------------|--------------------------|-------------------|
| Super Admin | superadmin@gmail.com     | [REDACTED - rotate before deployment]  |
| Admin       | admin@gmail.com          | [REDACTED - rotate before deployment]       |
| Moderator   | moderator@gmail.com      | Moderator@2025!   |
| User        | user@gmail.com           | [REDACTED - rotate before deployment]        |

> **Change all passwords immediately after first deployment.**

---

## API Docs

```
http://localhost:3000/api/docs    ← Swagger UI (all endpoints)
http://localhost:3000/health      ← Health check (DB + Redis status)
```

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Internet                             │
└──────────────────────┬──────────────────────────────────┘
                       │ HTTPS (443)
                ┌──────▼──────┐
                │    Nginx     │  Reverse proxy + SSL (Let's Encrypt)
                └──────┬───┬──┘
                       │   └─── Static files → /var/www/html (React SPA)
                  /api/*│
                ┌───────▼──────┐
                │  Node.js v20  │  PM2 cluster mode · Port 3000
                │  Express API  │
                └──┬──┬──┬──┬──┘
                   │  │  │  │
          MySQL────┘  │  │  └────Redis (localhost)
         (RDS)      S3 │  SES
                       │
                    Stripe
```

**Server:** AWS EC2 Ubuntu 22.04 · IP: `34.228.69.89`

---

## Tech Stack

| Layer      | Technology                                              |
|------------|---------------------------------------------------------|
| Runtime    | Node.js v20 LTS                                         |
| Framework  | Express.js                                              |
| Database   | MySQL 8 on AWS RDS via Sequelize v6                     |
| Cache      | Redis (EC2-hosted)                                      |
| Auth       | JWT (15min access + 7d refresh httpOnly cookie) + OAuth |
| Payments   | Stripe (PaymentIntents + Webhooks)                      |
| Queue      | Bull + Redis                                            |
| Storage    | AWS S3 + sharp image optimization                       |
| Email      | AWS SES + Nodemailer fallback                           |
| Real-time  | Socket.io                                               |
| API Docs   | Swagger UI at `/api/docs`                               |
| Process    | PM2 cluster mode                                        |
| Frontend   | React 18 + TypeScript + Vite + Tailwind CSS             |
| Deploy     | EC2 + Nginx + Let's Encrypt                             |

---

## Project Structure

```
raise-project/
├── backend/
│   ├── src/
│   │   ├── app.js                    # Express app (dotenv first, CORS, middleware)
│   │   ├── server.js                 # HTTP + Socket.io entry point
│   │   ├── config/
│   │   │   ├── database.js           # Sequelize connection pool
│   │   │   ├── redis.js              # Redis client
│   │   │   ├── aws.js                # S3 + SES
│   │   │   ├── passport.js           # OAuth strategies
│   │   │   └── swagger.js            # OpenAPI 3.0 spec
│   │   ├── models/                   # 24 Sequelize models + associations
│   │   ├── controllers/              # 15 controllers
│   │   ├── routes/v1/                # 16 route files
│   │   ├── middleware/               # auth, cache, validate, upload, rateLimiter, errorHandler
│   │   ├── services/                 # s3.service, email.service
│   │   ├── jobs/                     # Bull queue (email, cleanup, reports)
│   │   └── utils/                    # logger, ApiError, ApiResponse, token, paginate
│   ├── migrations/                   # Single migration — all 24 tables
│   ├── seeders/                      # Initial data (accounts + products + settings)
│   ├── tests/
│   │   ├── unit/
│   │   │   ├── utils.test.js         # Token, ApiError, paginate utilities
│   │   │   └── controllers.test.js   # Phase 4 controllers (mocked)
│   │   └── integration/
│   │       ├── auth.test.js          # Register, login, verify, forgot-password
│   │       ├── user.test.js          # GET/PUT /users/me, password change
│   │       ├── admin.test.js         # Admin login, dashboard, user management
│   │       ├── protected.test.js     # JWT guards, public routes, response envelope
│   │       ├── api.test.js           # Speakers, sessions, tickets, news, FAQ
│   │       └── phase4.test.js        # Tracks, discounts, content pages, settings
├── deploy/
│   ├── ec2-setup.sh                  # Full server bootstrap
│   ├── nginx.conf                    # Nginx config (HTTP→HTTPS, SPA fallback)
│   ├── pm2.config.js                 # PM2 cluster config
│   ├── create-env.sh                 # Interactive .env setup
│   ├── rds-init.sql                  # Database + user creation
│   ├── ssl-setup.sh                  # Let's Encrypt SSL
│   ├── deploy.sh                     # Zero-downtime deploy script
│   └── rollback.sh                   # Git rollback script
└── frontend/
    ├── src/
    │   ├── lib/api.ts                # Axios + JWT interceptor + silent refresh
    │   ├── context/AuthContext.tsx   # JWT auth state (in-memory token)
    │   ├── hooks/
    │   │   ├── useAuth.ts            # Auth hook
    │   │   └── usePublicSettings.ts  # Site config hook
    │   ├── components/
    │   │   ├── StripeCheckout.tsx    # Full Stripe payment modal
    │   │   └── admin/AdminSidebar.tsx
    │   └── pages/
    │       ├── Auth.tsx              # Login + register + OAuth
    │       ├── Profile.tsx           # User profile + orders
    │       ├── Tickets.tsx           # Ticket purchase with Stripe
    │       ├── ResetPassword.tsx
    │       └── admin/
    │           ├── AdminLogin.tsx    # Admin panel login + TOTP
    │           ├── Dashboard.tsx     # KPIs + charts
    │           ├── SpeakersAdmin.tsx
    │           ├── SessionsAdmin.tsx
    │           ├── TracksAdmin.tsx
    │           ├── CompaniesAdmin.tsx
    │           ├── TicketsAdmin.tsx
    │           ├── DiscountsAdmin.tsx
    │           ├── ContentPagesAdmin.tsx
    │           └── UserRolesAdmin.tsx
    └── .env.example
```

---

## Database Schema (24 tables)

| Table                  | Purpose                                                       |
|------------------------|---------------------------------------------------------------|
| `users`                | Attendees, startups, investors, speakers, partners            |
| `admins`               | Admin panel users with optional TOTP 2FA                      |
| `sessions`             | JWT session tracking + refresh token rotation                 |
| `password_resets`      | One-time reset tokens (hashed)                                |
| `email_verifications`  | Email verification tokens (hashed)                            |
| `oauth_accounts`       | Google / GitHub / Facebook linked accounts                    |
| `speakers`             | Speaker profiles (bilingual)                                  |
| `tracks`               | Program tracks (Main Stage, Investors Track, etc.)            |
| `program_sessions`     | Full conference schedule                                      |
| `session_registrations`| User session bookings + waitlist                              |
| `companies`            | Startups, investors, partners, sponsors                       |
| `ticket_products`      | Ticket tiers (Explorer, Professional, Investor, Startup)      |
| `orders`               | Ticket purchases with QR codes + Stripe payment IDs          |
| `discount_codes`       | Promo codes (percent or fixed amount)                         |
| `meeting_requests`     | Investor-startup 1:1 scheduling                               |
| `news_posts`           | Bilingual news/blog                                           |
| `faqs`                 | Bilingual FAQ                                                 |
| `notifications`        | In-app user notifications                                     |
| `media`                | S3-backed file library                                        |
| `settings`             | Key-value site configuration (public + private)               |
| `feature_flags`        | Live feature toggles (no deploy required)                     |
| `activity_logs`        | Admin audit trail                                             |
| `email_templates`      | Editable transactional email templates                        |
| `content_pages`        | Bilingual CMS pages (JSON content blocks)                     |

---

## API Endpoints

Base URL: `https://yourdomain.com/api/v1`

### Auth (`/auth`)
| Method | Path                        | Auth | Description                        |
|--------|-----------------------------|------|------------------------------------|
| POST   | `/register`                 | —    | Register new user                  |
| POST   | `/login`                    | —    | Login, returns JWT + refresh cookie|
| POST   | `/logout`                   | User | Invalidate session                 |
| POST   | `/refresh-token`            | Cookie | Get new access token             |
| POST   | `/forgot-password`          | —    | Send password reset email          |
| POST   | `/reset-password`           | —    | Reset with token                   |
| GET    | `/verify-email/:token`      | —    | Verify email address               |
| POST   | `/resend-verification`      | —    | Resend verification email          |
| GET    | `/google` `/github` `/facebook` | — | OAuth flows                    |

### Users (`/users`)
| Method | Path                          | Auth | Description                    |
|--------|-------------------------------|------|--------------------------------|
| GET    | `/me`                         | User | Get own profile                |
| PUT    | `/me`                         | User | Update profile                 |
| POST   | `/me/avatar`                  | User | Upload avatar to S3            |
| PUT    | `/me/password`                | User | Change password                |
| GET    | `/me/orders`                  | User | Own ticket orders              |
| GET    | `/me/sessions`                | User | Active JWT sessions            |
| DELETE | `/me/sessions/:id`            | User | Revoke a session               |
| GET    | `/me/notifications`           | User | Notifications                  |
| PUT    | `/me/notifications/:id/read`  | User | Mark notification as read      |

### Content (public)
| Path                      | Description                         |
|---------------------------|-------------------------------------|
| `GET /speakers`           | List speakers (filterable)          |
| `GET /speakers/:id`       | Speaker detail                      |
| `GET /sessions`           | Program schedule                    |
| `GET /sessions/:id`       | Session detail                      |
| `POST /sessions/:id/register` | Register for session (User)    |
| `GET /tracks`             | Program tracks                      |
| `GET /companies`          | Companies list                      |
| `GET /tickets/products`   | Ticket tiers                        |
| `POST /tickets/validate-discount` | Validate promo code         |
| `GET /news`               | News list                           |
| `GET /news/:slug`         | Article by slug                     |
| `GET /faq`                | FAQ list                            |
| `GET /content-pages/:slug`| CMS page by slug                    |
| `GET /settings/public`    | Public site settings + feature flags|

### Admin Panel (`/admin`) — requires admin JWT
| Path                              | Role          | Description               |
|-----------------------------------|---------------|---------------------------|
| `POST /auth/login`                | —             | Admin login + TOTP        |
| `GET /dashboard/stats`            | Any admin     | KPI stats                 |
| `GET /dashboard/charts`           | Any admin     | Chart data                |
| `CRUD /users`                     | Any admin     | User management           |
| `PUT /users/:id/status`           | Any admin     | Ban / unban user          |
| `PUT /users/:id/role`             | Any admin     | Change user role          |
| `CRUD /admins`                    | super_admin   | Admin management          |
| `GET|PUT /settings`               | Any admin     | Site settings             |
| `GET|PUT /feature-flags`          | Any admin     | Feature toggles           |
| `GET /media` `POST /media`        | Any admin     | Media library             |
| `GET /logs`                       | Any admin     | Audit trail               |

---

## Running Tests

```bash
cd backend

# All tests
npm test

# Unit tests only (no DB required)
npm run test:unit

# Integration tests (requires DB)
npm run test:integration

# With coverage report (target: 70%)
npm run test:coverage
```

### Test files

| File                             | Covers                                          |
|----------------------------------|-------------------------------------------------|
| `unit/utils.test.js`             | Token, ApiError, paginate utilities             |
| `unit/controllers.test.js`       | Tracks, Discounts, ContentPages, Settings (mocked) |
| `integration/auth.test.js`       | Register, login, verify-email, forgot-password  |
| `integration/user.test.js`       | GET/PUT /users/me, password change, sessions    |
| `integration/admin.test.js`      | Admin login, dashboard, user management, guards |
| `integration/protected.test.js`  | JWT guards, public routes, response envelope    |
| `integration/api.test.js`        | Speakers, sessions, tickets, news, FAQ          |
| `integration/phase4.test.js`     | Tracks, discounts, content pages, public settings|

---

## Environment Variables

### Backend (`backend/.env`)

```env
# Server
NODE_ENV=production
PORT=3000
APP_URL=https://yourdomain.com
FRONTEND_URL=https://yourdomain.com
CORS_ORIGINS=https://yourdomain.com,http://localhost:5173

# Database (AWS RDS MySQL 8)
DB_HOST=your-rds-endpoint.rds.amazonaws.com
DB_PORT=3306
DB_NAME=raise_db
DB_USER=raise_user
DB_PASSWORD=your_strong_password

# JWT — generate with: openssl rand -base64 48
JWT_ACCESS_SECRET=<min 32 chars>
JWT_REFRESH_SECRET=<min 32 chars>
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d
ADMIN_JWT_SECRET=<min 32 chars>
ADMIN_JWT_EXPIRES=2h
BCRYPT_ROUNDS=12

# OAuth
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GITHUB_CLIENT_ID=...
GITHUB_CLIENT_SECRET=...
FACEBOOK_APP_ID=...
FACEBOOK_APP_SECRET=...

# AWS
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_S3_BUCKET=raise-experience-hub
AWS_SES_FROM=noreply@yourdomain.com

# Redis
REDIS_HOST=127.0.0.1
REDIS_PORT=6379

# Stripe
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PUBLISHABLE_KEY=pk_live_...
```

### Frontend (`frontend/.env`)

```env
VITE_API_URL=https://yourdomain.com/api/v1
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_...
```

---

## Production Deployment

See **PHASE_3_DEPLOY_GUIDE.md** for the complete 12-step runbook.

Quick reference:
```bash
# On EC2 — first time only
sudo bash deploy/ec2-setup.sh
mysql -h $RDS_HOST -u admin -p < deploy/rds-init.sql
bash deploy/create-env.sh          # interactive secrets setup
npm run db:migrate && npm run db:seed
# Build frontend → copy to /var/www/html
pm2 start deploy/pm2.config.js && pm2 save && pm2 startup
# Configure nginx domain, then:
sudo bash deploy/ssl-setup.sh

# All subsequent deploys (zero-downtime)
bash deploy/deploy.sh
```

---

## Security Notes

- **Access token in memory** — stored in JS memory only, never localStorage. Protected against XSS token theft.
- **Refresh token in httpOnly cookie** — inaccessible to JavaScript. Auto-sent on `/auth/refresh-token`.
- **Admin auth completely separate** — different JWT secret, different table (`admins` not `users`). Compromised user token cannot touch admin routes.
- **Soft deletes** — users are flagged `is_deleted=true`, never hard-deleted. Discount codes with usage history are deactivated, not deleted.
- **Feature flags** — any feature toggleable live from admin panel without a deploy.
- **Rate limiting** — auth routes capped at 10 req/15min per IP. Global limiter on all routes.

---

## Key Design Decisions

**Separate admin auth** — Admin tokens use `ADMIN_JWT_SECRET`. A compromised user JWT cannot access any `/admin/*` route.

**Token in memory (frontend)** — Access tokens live in a JS variable. Refresh tokens use httpOnly cookies. This eliminates the most common XSS attack vector.

**Bilingual first** — All content models have `_ar` fields. The `/settings/public` endpoint exposes the current language preference. The `usePublicSettings` hook makes these available everywhere in the frontend.

**Bull queues for email** — All emails are queued and processed asynchronously. A failed SES delivery doesn't break the request that triggered it.

---

## License

Private — RAISE Experience Hub · USAM + Flowly + Start Hub Ventures. All rights reserved.
