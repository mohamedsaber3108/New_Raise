> **Legacy document (old RAISE project).** Kept for history only. Do not use it for deployment: use `deploy/DEPLOY.md`. Credentials mentioned here were redacted and must never be reused.

# RAISE Experience Hub — Phase 1 Summary
**Database & Models + Backend Core + Admin Backend + Project APIs + Deploy Files**

---

## ✅ What Was Completed in This Phase

### 🗄️ Database Schema (MySQL on RDS)

All 24 tables designed and built with full Sequelize models, one complete migration, and a seeder:

| Table | Purpose |
|---|---|
| `users` | Attendees, startups, investors, speakers — roles + soft delete |
| `admins` | Admin panel users with TOTP 2FA support |
| `sessions` | JWT session tracking (access + refresh token hashes) |
| `password_resets` | One-time reset tokens, 1hr expiry |
| `email_verifications` | Email verification tokens |
| `oauth_accounts` | Google / GitHub / Facebook / LinkedIn links |
| `speakers` | Speaker profiles with featured flag, bilingual |
| `tracks` | Program tracks (Main Stage, Investor Track, etc.) |
| `program_sessions` | Full schedule — day, time, capacity, speaker IDs |
| `session_registrations` | User ↔ session bookings with waitlist support |
| `companies` | Startups + investors + partners + sponsors in one table |
| `ticket_products` | 4 tiers: Explorer, Professional, Investor, Startup |
| `orders` | Ticket purchases with QR codes and discount support |
| `discount_codes` | Promo codes with % or fixed discount, expiry, usage limits |
| `meeting_requests` | Investor-startup 1:1 meeting scheduling |
| `news_posts` | Bilingual news/blog with slugs |
| `faqs` | Bilingual FAQ with categories and sort order |
| `notifications` | Per-user in-app notifications |
| `media` | S3-backed file/image library |
| `settings` | Site config (event date, location, site name, etc.) |
| `feature_flags` | Toggle features live without deploy |
| `activity_logs` | Full audit trail of admin actions |
| `email_templates` | Editable email templates |
| `content_pages` | Bilingual CMS pages |

### ⚙️ Backend Core (Node.js v20 + Express)

**Files created:**
```
backend/
├── server.js                    # HTTP + Socket.io entry point, graceful shutdown
├── src/
│   ├── app.js                   # Express setup — all middleware stack
│   ├── config/
│   │   ├── database.js          # Sequelize + connection pool + retry
│   │   ├── redis.js             # Redis client
│   │   ├── aws.js               # S3 + SES clients
│   │   ├── passport.js          # OAuth: Google, GitHub, Facebook
│   │   ├── swagger.js           # OpenAPI 3.0 spec
│   │   └── sequelize-cli.js     # Sequelize CLI config
│   ├── models/
│   │   ├── index.js             # All models + associations
│   │   ├── User.js, Admin.js, Session.js, PasswordReset.js
│   │   ├── EmailVerification.js, OAuthAccount.js
│   │   ├── Speaker.js, Track.js, ProgramSession.js, SessionRegistration.js
│   │   ├── Company.js, TicketProduct.js, Order.js, DiscountCode.js
│   │   ├── MeetingRequest.js, NewsPost.js, FAQ.js, Notification.js
│   │   ├── Media.js, Setting.js, FeatureFlag.js, ActivityLog.js
│   │   ├── EmailTemplate.js, ContentPage.js
│   ├── middleware/
│   │   ├── auth.js              # JWT guard, admin guard, optional auth
│   │   ├── role.js              # Role-based access control
│   │   ├── validate.js          # Joi validation wrapper
│   │   ├── rateLimiter.js       # Global + auth + upload rate limits
│   │   ├── cache.js             # Redis cache middleware + clear helper
│   │   ├── upload.js            # Multer (memory → S3 stream)
│   │   └── errorHandler.js      # Global error handler + 404
│   ├── utils/
│   │   ├── logger.js            # Winston (file + console transports)
│   │   ├── ApiError.js          # Custom error class with factory methods
│   │   ├── ApiResponse.js       # Consistent JSON envelope
│   │   ├── token.js             # JWT generate/verify + random token helpers
│   │   └── paginate.js          # Pagination + safe sorting
│   ├── services/
│   │   ├── s3.service.js        # Upload (with sharp optimize), delete, presign
│   │   └── email.service.js     # AWS SES + Nodemailer fallback + 5 templates
│   ├── jobs/
│   │   └── queue.js             # Bull email queue + daily cleanup cron
│   ├── controllers/
│   │   ├── auth.controller.js   # Register, login, logout, refresh, forgot/reset, verify, OAuth
│   │   ├── user.controller.js   # Profile, avatar, password, sessions, notifications, orders
│   │   ├── admin.controller.js  # Dashboard, users, settings, flags, media, logs, admins, TOTP
│   │   ├── speakers.controller.js
│   │   ├── sessions.controller.js  # Program sessions + seat registration
│   │   ├── companies.controller.js # Startups + investors
│   │   ├── tickets.controller.js   # Products, orders, discount validation + QR codes
│   │   ├── meetings.controller.js  # 1:1 meeting requests (create, respond, cancel)
│   │   ├── news.controller.js
│   │   └── faq.controller.js
│   └── routes/v1/
│       ├── index.js             # Route aggregator
│       ├── auth.routes.js       # All auth routes incl. OAuth callbacks
│       ├── user.routes.js       # Protected user routes
│       ├── speakers.routes.js
│       ├── sessions.routes.js
│       ├── companies.routes.js
│       ├── tickets.routes.js
│       ├── meetings.routes.js
│       ├── news.routes.js
│       ├── faq.routes.js
│       └── admin.routes.js      # Full admin panel routes
├── migrations/
│   └── 20240101000001-create-all-tables.js  # One complete migration for all 24 tables
├── seeders/
│   └── 20240101000001-seed-initial-data.js  # Super Admin + tickets + speakers + settings
├── tests/
│   ├── setup.js
│   ├── unit/utils.test.js       # Token, ApiError, ApiResponse, paginate tests
│   └── integration/
│       ├── auth.test.js         # Register, login, verify email tests
│       └── protected.test.js    # JWT guards, role guards, response shape
├── .env.example                 # Every env variable explained
├── .sequelizerc
└── package.json
```

### 🚀 Deploy Files
```
deploy/
├── ec2-setup.sh     # Full server bootstrap (Node, PM2, Nginx, Redis, UFW)
├── nginx.conf       # HTTP→HTTPS, reverse proxy, gzip, security headers
├── pm2.config.js    # Cluster mode, 500MB memory restart
├── rds-init.sql     # CREATE DATABASE + user + permissions
├── ssl-setup.sh     # Certbot Let's Encrypt + auto-renewal cron
├── deploy.sh        # One-command zero-downtime deploy
└── rollback.sh      # Git rollback + PM2 reload
```

---

## 📋 API Endpoints Built (all under `/api/v1/`)

**AUTH** — register, login, logout, refresh-token, forgot-password, reset-password, verify-email, resend-verification, Google/GitHub/Facebook OAuth

**USERS** — me (get/put/delete), avatar, password, sessions (list/revoke), notifications, orders

**SPEAKERS** — list, get, create, update, delete (admin)

**PROGRAM SESSIONS** — list, get, create, update, delete (admin), register/unregister (user)

**COMPANIES** — list (filterable by type/sector/stage), get, create (auth), update/delete (admin)

**TICKETS** — list products, get product, validate discount, create order (with QR code), admin CRUD

**MEETINGS** — list (sent/received), create request, respond (accept/decline), cancel

**NEWS** — list (paginated), get by slug, admin CRUD

**FAQ** — list (by category), admin CRUD

**ADMIN** — login (+ TOTP 2FA), dashboard stats, charts, full user management, settings, feature flags, media manager, activity logs, admin management

**SYSTEM** — GET /health, GET /api/v1/health, GET /api/docs

---

## 🔑 Seeded Credentials
- **Super Admin**: `superadmin@raise.com` / `[REDACTED - rotate before deployment]`
- **Demo User**: `demo@raise.com` / `[REDACTED - rotate before deployment]`

---

## ❓ What Remains (Phases 5 & 6)

- **Phase 5** — Update the React frontend to use this Node.js API (replace all Supabase calls with Axios calls to `/api/v1/...`)
- **Phase 6** — Connect the existing Admin pages to the new admin API endpoints

---

## ⚠️ Decisions Needed Before Phase 5

1. **Domain name** — Replace `yourdomain.com` in nginx.conf and .env.example
2. **GitHub repo URL** — Replace in ec2-setup.sh
3. **Stripe** — Do you want me to add full Stripe payment flow for paid tickets?
4. **LinkedIn OAuth** — Passport strategy included but client ID/secret needed separately
5. **Frontend integration** — The existing React frontend uses Supabase. In Phase 5 I will strip Supabase and wire everything to this Node.js backend.
