#!/usr/bin/env bash
# 02-env.sh  Creates /var/www/raisee/shared/.env (mode 600, owner raisee).
#
# Usage: ./02-env.sh [--dry-run] [--yes]
# Generates the JWT secrets itself, reads the database password from shared/db.cnf, and asks
# for the rest. Secrets are typed hidden and are never printed. Optional values (SMTP,
# Stripe) can be skipped with Enter and added later by editing the file.
# For automation, pre-set: RAISEE_ADMIN_EMAIL, RAISEE_ADMIN_PASSWORD, RAISEE_SMTP_HOST,
# RAISEE_SMTP_PORT, RAISEE_SMTP_USER, RAISEE_SMTP_PASS, RAISEE_STRIPE_SECRET,
# RAISEE_STRIPE_WEBHOOK, RAISEE_STRIPE_PUBLISHABLE, RAISEE_REDIS_DB, RAISEE_REDIS_PASSWORD.
# If the file already exists it is kept as it is; only the missing key NAMES are listed.
# Expected output ends with: "ENV OK" and the list of key names present.
# Undo: the file is the only thing written. Move it aside with mv; see DEPLOY.md.

set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=lib.sh
. "${HERE}/lib.sh"
parse_args "$@"
[ "${#ARGS[@]}" -eq 0 ] || die "unknown argument: ${ARGS[0]}"
lock_or_die

REQUIRED_KEYS=(NODE_ENV PORT APP_URL FRONTEND_URL BRAND_NAME DB_HOST DB_PORT DB_SSL DB_NAME DB_USER DB_PASSWORD
  JWT_ACCESS_SECRET JWT_REFRESH_SECRET ADMIN_JWT_SECRET ADMIN_EMAIL ADMIN_PASSWORD REDIS_HOST REDIS_PORT REDIS_DB REDIS_PREFIX CORS_ORIGINS)

if [ "$DRY_RUN" -eq 0 ]; then
  [ -f "$SETUP_MARKER" ] || die "run 01-setup.sh first"
fi

if [ "$DRY_RUN" -eq 0 ] && as_app test -f "$ENV_FILE"; then
  log "${ENV_FILE} already exists and is kept unchanged."
  MISSING=()
  for k in "${REQUIRED_KEYS[@]}"; do
    [ -n "$(conf_get "$ENV_FILE" "$k")" ] || MISSING+=("$k")
  done
  if [ "${#MISSING[@]}" -gt 0 ]; then
    warn "keys missing or empty (edit the file as raisee): ${MISSING[*]}"
    exit 1
  fi
  log "ENV OK (all required keys present)"
  exit 0
fi

DOMAIN="$(conf_get "$CONF_FILE" DOMAIN)"; DOMAIN="${DOMAIN:-$DEFAULT_DOMAIN}"
TEST_DOMAIN="$(conf_get "$CONF_FILE" TEST_DOMAIN)"
DB_PASS="$(conf_get "$DBCNF_FILE" password)"
if [ "$DRY_RUN" -eq 0 ] && [ -z "$DB_PASS" ]; then die "database password not found in ${DBCNF_FILE}"; fi

ADMIN_EMAIL="${RAISEE_ADMIN_EMAIL:-}"
ask ADMIN_EMAIL "First admin e-mail"
ADMIN_PASSWORD="${RAISEE_ADMIN_PASSWORD:-}"
ask_secret ADMIN_PASSWORD "First admin password (12+ characters)"
if [ "$DRY_RUN" -eq 0 ] && [ "${#ADMIN_PASSWORD}" -lt 12 ]; then die "admin password is shorter than 12 characters"; fi
SMTP_HOST="${RAISEE_SMTP_HOST:-}"; SMTP_PORT="${RAISEE_SMTP_PORT:-}"; SMTP_USER="${RAISEE_SMTP_USER:-}"; SMTP_PASS="${RAISEE_SMTP_PASS:-}"
if [ "$DRY_RUN" -eq 0 ] && [ -t 0 ] && [ -z "$SMTP_HOST" ]; then
  read -r -p "SMTP host (Enter to skip SMTP for now): " SMTP_HOST
fi
if [ -n "$SMTP_HOST" ]; then
  ask SMTP_PORT "SMTP port" "587"
  ask SMTP_USER "SMTP user"
  ask_secret SMTP_PASS "SMTP password"
fi
STRIPE_SECRET="${RAISEE_STRIPE_SECRET:-}"; STRIPE_WEBHOOK="${RAISEE_STRIPE_WEBHOOK:-}"; STRIPE_PUBLISHABLE="${RAISEE_STRIPE_PUBLISHABLE:-}"
ask_secret STRIPE_SECRET "Stripe secret key" optional
ask_secret STRIPE_WEBHOOK "Stripe webhook secret" optional
if [ -z "$STRIPE_PUBLISHABLE" ] && [ "$DRY_RUN" -eq 0 ] && [ -t 0 ]; then
  read -r -p "Stripe publishable key (Enter to skip): " STRIPE_PUBLISHABLE
fi
REDIS_DB="${RAISEE_REDIS_DB:-}"
ask REDIS_DB "Redis database number reserved for RAISEE (must be empty)" "5"
REDIS_PASSWORD="${RAISEE_REDIS_PASSWORD:-}"
ask_secret REDIS_PASSWORD "Redis password" optional

for v in ADMIN_EMAIL ADMIN_PASSWORD SMTP_HOST SMTP_PORT SMTP_USER SMTP_PASS STRIPE_SECRET STRIPE_WEBHOOK STRIPE_PUBLISHABLE REDIS_DB REDIS_PASSWORD; do
  check_value "$v" "${!v}"
done
case "$REDIS_DB" in ''|*[!0-9]*) die "REDIS_DB must be a number" ;; esac

# The chosen Redis database must be unused. Other databases are only listed, never written.
if [ "$DRY_RUN" -eq 0 ]; then
  if have redis-cli; then
    KS="$(REDISCLI_AUTH="$REDIS_PASSWORD" redis-cli INFO keyspace 2>&1)" || die "cannot read Redis keyspace. Check the Redis password."
    case "$KS" in *NOAUTH*|*"invalid password"*|*WRONGPASS*) die "Redis needs a password (set RAISEE_REDIS_PASSWORD)" ;; esac
    if printf '%s\n' "$KS" | grep -q "^db${REDIS_DB}:"; then
      die "Redis database ${REDIS_DB} already has keys. Choose another number (RAISEE_REDIS_DB)."
    fi
  else
    die "redis-cli is not installed, cannot verify Redis database ${REDIS_DB}"
  fi
fi

JWT_ACCESS="$(openssl rand -hex 48)"
JWT_REFRESH="$(openssl rand -hex 48)"
JWT_ADMIN="$(openssl rand -hex 48)"
CORS="https://${DOMAIN}"
if [ -n "$TEST_DOMAIN" ] && [ "$TEST_DOMAIN" != "none" ]; then CORS="${CORS},https://${TEST_DOMAIN}"; fi

write_file_as_app "$ENV_FILE" 600 <<EOF
NODE_ENV='production'
PORT='${APP_PORT}'
APP_URL='https://${DOMAIN}'
FRONTEND_URL='https://${DOMAIN}'
BRAND_NAME='RAISEE.EG'
BRAND_EMAIL='${ADMIN_EMAIL}'
ADMIN_EMAIL='${ADMIN_EMAIL}'
ADMIN_PASSWORD='${ADMIN_PASSWORD}'
DB_HOST='127.0.0.1'
DB_PORT='3306'
DB_SSL='false'
DB_NAME='${DB_NAME}'
DB_USER='${DB_USER}'
DB_PASSWORD='${DB_PASS}'
JWT_ACCESS_SECRET='${JWT_ACCESS}'
JWT_REFRESH_SECRET='${JWT_REFRESH}'
JWT_ACCESS_EXPIRES='15m'
JWT_REFRESH_EXPIRES='7d'
ADMIN_JWT_SECRET='${JWT_ADMIN}'
ADMIN_JWT_EXPIRES='8h'
REDIS_HOST='127.0.0.1'
REDIS_PORT='6379'
REDIS_PASSWORD='${REDIS_PASSWORD}'
REDIS_DB='${REDIS_DB}'
REDIS_PREFIX='raisee:'
SMTP_HOST='${SMTP_HOST}'
SMTP_PORT='${SMTP_PORT}'
SMTP_USER='${SMTP_USER}'
SMTP_PASS='${SMTP_PASS}'
BCRYPT_ROUNDS='12'
CORS_ORIGINS='${CORS}'
RATE_LIMIT_WINDOW_MS='900000'
RATE_LIMIT_MAX='300'
AUTH_RATE_LIMIT_MAX='10'
FORM_RATE_LIMIT_MAX='20'
MAX_FILE_SIZE_MB='10'
STRIPE_SECRET_KEY='${STRIPE_SECRET}'
STRIPE_WEBHOOK_SECRET='${STRIPE_WEBHOOK}'
STRIPE_PUBLISHABLE_KEY='${STRIPE_PUBLISHABLE}'
EOF
DB_PASS=""; ADMIN_PASSWORD=""; JWT_ACCESS=""; JWT_REFRESH=""; JWT_ADMIN=""; SMTP_PASS=""; STRIPE_SECRET=""; STRIPE_WEBHOOK=""; REDIS_PASSWORD=""

if [ "$DRY_RUN" -eq 0 ]; then
  log "keys written (names only):"
  as_app cut -d= -f1 "$ENV_FILE" | tr '\n' ' '; printf '\n'
fi
log "ENV OK"
