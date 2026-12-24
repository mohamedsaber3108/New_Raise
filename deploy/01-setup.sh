#!/usr/bin/env bash
# 01-setup.sh  One-time setup: user raisee, /var/www/raisee, own MariaDB database and user.
#
# Usage: ./01-setup.sh [--dry-run] [--yes]
# Installs only what is missing (nginx, MariaDB, Redis, certbot, git, PM2). It never changes
# the configuration of anything that already exists and never upgrades packages.
# Node.js: installs Ubuntu's version (or NodeSource 22 when that is older than 20) if there is none; stops if an older or per-user one is in use.
# STOPS if port 3210, /var/www/raisee, the user or the database exist and the setup
# marker is missing (that means something else owns them).
# Run twice: the second run sees the marker, prints "already set up" and exits 0.
# Prompts: domain, optional test domain, repository URL, default branch. No secrets are typed;
# the database password is generated and stored in /var/www/raisee/shared/db.cnf (mode 600).
# Expected output ends with: "SETUP OK".
# Undo: see "Undo step 01" in DEPLOY.md.

# shellcheck disable=SC2016
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=lib.sh
. "${HERE}/lib.sh"
parse_args "$@"
[ "${#ARGS[@]}" -eq 0 ] || die "unknown argument: ${ARGS[0]}"
lock_or_die

if [ -f "$SETUP_MARKER" ]; then
  log "already set up (${SETUP_MARKER} exists). Nothing to do."
  exit 0
fi

# 1. Preconditions
log "step 1/7: checks"
# Node must work for every user. A copy under someone's home (nvm) is invisible to raisee.
node_ok() { have node && case "$(readlink -f "$(command -v node)")" in /home/*|/root/*) false ;; *) [ "$(node -p 'process.versions.node.split(".")[0]')" -ge 20 ] ;; esac; }
if ! node_ok; then
  if have node; then die "node is $(command -v node) ($(node -v)). A system-wide Node 20+ is needed, and replacing yours could affect another project. Ask before continuing."; fi
  run_root apt-get update
  CAND="$(apt-cache policy nodejs 2>/dev/null | sed -n 's/^ *Candidate: \([0-9][0-9]*\)\..*/\1/p')"
  if [ "${CAND:-0}" -ge 20 ]; then
    confirm "Node.js is not installed. Install version ${CAND} from Ubuntu itself?"
    run_root env DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends nodejs npm
  else
    confirm "Node.js is not installed and Ubuntu's own version is too old. Install Node 22 from the official NodeSource repository?"
    run_root install -d -m 755 /etc/apt/keyrings
    run bash -c 'set -euo pipefail; curl -fsSL https://deb.nodesource.com/gpgkey/nodesource.gpg.key | sudo gpg --dearmor --yes -o /etc/apt/keyrings/nodesource.gpg'
    run bash -c 'echo "deb [signed-by=/etc/apt/keyrings/nodesource.gpg] https://deb.nodesource.com/node_22.x nodistro main" | sudo tee /etc/apt/sources.list.d/nodesource.list >/dev/null'
    run_root apt-get update
    run_root env DEBIAN_FRONTEND=noninteractive apt-get install -y nodejs
  fi
  if [ "$DRY_RUN" -eq 1 ]; then log "DRY-RUN stops here: the next checks need Node"; exit 0; fi
  hash -r
fi
have npm || die "npm is missing"
have openssl || die "openssl is missing"
have curl || die "curl is missing"
. /etc/os-release
[ "${ID:-}" = "ubuntu" ] || warn "this is ${ID:-unknown}, scripts are written for Ubuntu"

# 2. Ownership conflicts
log "step 2/7: make sure nothing here belongs to another project"
CONFLICTS=()
if port_in_use "$APP_PORT"; then CONFLICTS+=("port ${APP_PORT} is already listening"); fi
if [ -e "$APP_ROOT" ]; then CONFLICTS+=("${APP_ROOT} already exists"); fi
if user_exists; then CONFLICTS+=("user ${APP_USER} already exists"); fi
if [ -e "/etc/nginx/sites-available/${NGINX_SITE}" ]; then CONFLICTS+=("nginx site ${NGINX_SITE} already exists"); fi
if have mysql && "${SUDO[@]}" mysql -N -e "SHOW DATABASES LIKE '${DB_NAME}'" 2>/dev/null | grep -qx "$DB_NAME"; then
  CONFLICTS+=("database ${DB_NAME} already exists")
fi
if [ "${#CONFLICTS[@]}" -gt 0 ]; then
  printf '  - %s\n' "${CONFLICTS[@]}" >&2
  die "found the items above without a setup marker. Do not continue. Run 00-inventory.sh and ask the owner."
fi

# 3. Missing packages only
log "step 3/7: install missing packages only"
PKGS=()
have nginx || PKGS+=(nginx)
if ! have mariadbd && ! have mysqld; then PKGS+=(mariadb-server); fi
have redis-server || PKGS+=(redis-server)
have certbot || PKGS+=(certbot python3-certbot-nginx)
have git || PKGS+=(git)
if [ "${#PKGS[@]}" -gt 0 ]; then
  log "will install: ${PKGS[*]}"
  confirm "Install these packages with apt-get install (no upgrade of anything else)?"
  run_root env DEBIAN_FRONTEND=noninteractive apt-get update
  run_root env DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends "${PKGS[@]}"
else
  log "nothing to install"
fi
if ! have pm2; then
  log "installing PM2 globally (only pm2 is added)"
  run_root npm install -g pm2
fi
if [ "$DRY_RUN" -eq 0 ]; then
  systemctl is-active --quiet nginx || die "nginx is not running. Start it first, then re-run."
  systemctl is-active --quiet redis-server || systemctl is-active --quiet redis || die "Redis is not running. Start it first, then re-run."
  systemctl is-active --quiet mariadb || systemctl is-active --quiet mysql || die "MariaDB/MySQL is not running. Start it first, then re-run."
fi

# 4. Questions
log "step 4/7: questions"
ask DOMAIN "Final domain" "$DEFAULT_DOMAIN"
ask TEST_DOMAIN "Temporary test domain (leave as 'none' to skip)" "none"
ask REPO_URL "Git repository URL (https, no password in the URL)" "$DEFAULT_REPO"
ask DEFAULT_REF "Branch, tag or commit to deploy by default" "$DEFAULT_BRANCH"
for v in DOMAIN TEST_DOMAIN REPO_URL DEFAULT_REF; do check_value "$v" "${!v}"; done
case "$REPO_URL" in *@*:*|*://*:*@*) die "REPO_URL must not contain a password" ;; esac

# 5. User and folders
log "step 5/7: user and folders"
run_root useradd --system --create-home --home-dir "$APP_ROOT" --shell /usr/sbin/nologin "$APP_USER"
run_root chmod 755 "$APP_ROOT"
run_root install -d -o "$APP_USER" -g "$APP_USER" -m 755 "$RELEASES_DIR" "$SRC_DIR"
run_root install -d -o "$APP_USER" -g "$APP_USER" -m 750 "$BACKUP_DIR" "$LOG_DIR"
run_root install -d -o "$APP_USER" -g "$APP_USER" -m 700 "$SHARED_DIR"

# 6. Database (separate database and user; the password never appears in a command line)
log "step 6/7: database ${DB_NAME} and user ${DB_USER}"
DB_PASS="$(openssl rand -hex 24)"
if [ "$DRY_RUN" -eq 1 ]; then
  log "DRY-RUN would create database ${DB_NAME} (utf8mb4) and user ${DB_USER}@localhost limited to it"
else
  # shellcheck disable=SC2119
  db_root <<SQL
CREATE DATABASE \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER '${DB_USER}'@'localhost' IDENTIFIED BY '${DB_PASS}';
CREATE USER '${DB_USER}'@'127.0.0.1' IDENTIFIED BY '${DB_PASS}';
GRANT ALL PRIVILEGES ON \`${DB_NAME}\`.* TO '${DB_USER}'@'localhost';
GRANT ALL PRIVILEGES ON \`${DB_NAME}\`.* TO '${DB_USER}'@'127.0.0.1';
SQL
fi
write_file_as_app "$DBCNF_FILE" 600 <<EOF
[client]
host=127.0.0.1
port=3306
user=${DB_USER}
password=${DB_PASS}
EOF
write_file_as_app "$CONF_FILE" 600 <<EOF
DOMAIN=${DOMAIN}
TEST_DOMAIN=${TEST_DOMAIN}
REPO_URL=${REPO_URL}
DEFAULT_REF=${DEFAULT_REF}
EOF
DB_PASS=""

# 7. Marker
log "step 7/7: marker"
if [ "$DRY_RUN" -eq 0 ]; then
  as_app bash -c 'date -u +%FT%TZ > "$1"' _ "$SETUP_MARKER"
fi
log "SETUP OK"
