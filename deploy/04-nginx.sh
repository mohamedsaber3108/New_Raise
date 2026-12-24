#!/usr/bin/env bash
# 04-nginx.sh  Installs the standalone nginx site "raisee" (one file, one symlink).
#
# Usage: ./04-nginx.sh [--domains test|final|both] [--dry-run] [--yes]
# Default is "final". "test" uses TEST_DOMAIN from deploy.conf (for the temporary domain trial).
# Only /etc/nginx/sites-available/raisee and /etc/nginx/sites-enabled/raisee are written. No other
# nginx file is read for editing or changed, including the default site.
# STOPS if another enabled site already answers for one of the names.
# Runs "nginx -t" before the reload. If the test fails, the previous raisee file is put back
# (or the new file and link are removed when there was none) and nothing is reloaded.
# Run twice: the second run prints "nginx site already up to date" and exits 0.
# Expected output ends with: "NGINX OK" and "nginx: configuration file ... test is successful".
# Undo: see "Undo step 04" in DEPLOY.md.

set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=lib.sh
. "${HERE}/lib.sh"
parse_args "$@"
WHICH="final"
set -- "${ARGS[@]}"
while [ "$#" -gt 0 ]; do
  case "$1" in
    --domains) WHICH="${2:?--domains needs test, final or both}"; shift ;;
    *) die "unknown argument: $1" ;;
  esac
  shift
done
lock_or_die

DOMAIN="$(conf_get "$CONF_FILE" DOMAIN)"; DOMAIN="${DOMAIN:-$DEFAULT_DOMAIN}"
TEST_DOMAIN="$(conf_get "$CONF_FILE" TEST_DOMAIN)"
case "$WHICH" in
  final) NAMES="$DOMAIN" ;;
  test)
    { [ -n "$TEST_DOMAIN" ] && [ "$TEST_DOMAIN" != "none" ]; } || die "no TEST_DOMAIN in ${CONF_FILE}"
    NAMES="$TEST_DOMAIN" ;;
  both)
    { [ -n "$TEST_DOMAIN" ] && [ "$TEST_DOMAIN" != "none" ]; } || die "no TEST_DOMAIN in ${CONF_FILE}"
    NAMES="${DOMAIN} ${TEST_DOMAIN}" ;;
  *) die "--domains must be test, final or both" ;;
esac
for n in $NAMES; do
  case "$n" in *[!a-z0-9.-]*|.*|*..*) die "invalid domain name: $n" ;; esac
done

AVAILABLE="/etc/nginx/sites-available/${NGINX_SITE}"
ENABLED="/etc/nginx/sites-enabled/${NGINX_SITE}"

# Another site must not already own these names.
for n in $NAMES; do
  for f in /etc/nginx/sites-enabled/* /etc/nginx/conf.d/*.conf; do
    [ -e "$f" ] || continue
    [ "$(basename "$f")" = "$NGINX_SITE" ] && continue
    if grep -E "^\s*server_name\s.*\b${n//./\\.}\b" "$f" >/dev/null 2>&1; then
      die "${n} is already served by ${f}. Not touching it. Ask the owner."
    fi
  done
done

NEW="$(mktemp)"
trap 'rm -f "$NEW"' EXIT
cat >"$NEW" <<'EOF'
# Managed by RAISEE deploy/04-nginx.sh. Standalone site, do not edit other sites from here.
server {
    listen 80;
    listen [::]:80;
    server_name @@NAMES@@;

    root @@ROOT@@/frontend/dist;
    index index.html;
    client_max_body_size 12m;

    add_header X-Content-Type-Options nosniff always;
    add_header X-Frame-Options SAMEORIGIN always;
    add_header Referrer-Policy strict-origin-when-cross-origin always;

    location = /health {
        proxy_pass http://127.0.0.1:@@PORT@@/health;
    }

    location /api/docs {
        return 404;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:@@PORT@@;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 60s;
    }

    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        try_files $uri =404;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
EOF
sed -i "s|@@NAMES@@|${NAMES}|; s|@@ROOT@@|${CURRENT_LINK}|; s|@@PORT@@|${APP_PORT}|g" "$NEW"

if [ -f "$AVAILABLE" ] && [ -L "$ENABLED" ] && diff -q <("${SUDO[@]}" cat "$AVAILABLE") "$NEW" >/dev/null 2>&1; then
  log "nginx site already up to date"
  exit 0
fi
# After certbot added its HTTPS block the file differs on purpose. Do not overwrite it silently.
if [ -f "$AVAILABLE" ] && "${SUDO[@]}" grep -q 'managed by Certbot' "$AVAILABLE" 2>/dev/null; then
  if [ "$WHICH" = "final" ] && "${SUDO[@]}" grep -qE "server_name\s+${DOMAIN//./\\.}\s*;" "$AVAILABLE"; then
    log "the site already has HTTPS from certbot for ${DOMAIN}. Not rewriting it."
    exit 0
  fi
  confirm "The raisee site has certbot changes. Rewriting it removes the HTTPS block until 05-ssl.sh runs again. Continue?"
fi

BACKUP=""
if [ -f "$AVAILABLE" ]; then
  BACKUP="${BACKUP_DIR}/nginx-raisee-$(timestamp).conf"
  run "${SUDO[@]}" cp -p "$AVAILABLE" "$BACKUP"
  log "previous file saved to ${BACKUP}"
fi
run "${SUDO[@]}" install -m 644 "$NEW" "$AVAILABLE"
if [ ! -L "$ENABLED" ]; then run "${SUDO[@]}" ln -s "$AVAILABLE" "$ENABLED"; fi

if [ "$DRY_RUN" -eq 1 ]; then
  log "DRY-RUN would run nginx -t and reload nginx (only after a successful test)"
  exit 0
fi

if "${SUDO[@]}" nginx -t; then
  "${SUDO[@]}" systemctl reload nginx
  log "NGINX OK"
else
  warn "nginx -t failed. Restoring the previous state."
  if [ -n "$BACKUP" ]; then
    "${SUDO[@]}" cp -p "$BACKUP" "$AVAILABLE"
  else
    "${SUDO[@]}" rm -f "$ENABLED" "$AVAILABLE"
  fi
  "${SUDO[@]}" nginx -t || warn "nginx -t still fails after restore: this is not caused by the raisee site. Do not reload; ask the owner."
  exit 1
fi
