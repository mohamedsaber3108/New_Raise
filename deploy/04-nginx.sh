#!/usr/bin/env bash
# 04-nginx.sh  Installs the standalone nginx site "raisee" (one file, one symlink).
#
# Usage: ./04-nginx.sh [--domains test|final|both] [--replace-old] [--dry-run] [--yes]
#        ./04-nginx.sh --restore-old     (puts the previous RAISE site back)
# --replace-old: the first RAISE site already answers for the domain on this server. Its file is
# switched off (kept in sites-available, link recorded), only if it serves no other name.
# If a certificate for the domain exists, HTTPS is written directly, so the site never drops to http.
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
WHICH="final"; REPLACE_OLD=0; RESTORE_OLD=0
set -- "${ARGS[@]}"
while [ "$#" -gt 0 ]; do
  case "$1" in
    --domains) WHICH="${2:?--domains needs test, final or both}"; shift ;;
    --replace-old) REPLACE_OLD=1 ;;
    --restore-old) RESTORE_OLD=1 ;;
    *) die "unknown argument: $1" ;;
  esac
  shift
done
lock_or_die

OLD_RECORD="${SHARED_DIR}/old-raise-site"
OLD_KEEP="/etc/nginx/raise-old-site.disabled"
reload_or_fail() { "${SUDO[@]}" nginx -t && "${SUDO[@]}" systemctl reload nginx; }

if [ "$RESTORE_OLD" -eq 1 ]; then
  OLD="$(as_app cat "$OLD_RECORD" 2>/dev/null || true)"
  { [ -n "$OLD" ] && { [ -e "$OLD_KEEP" ] || [ -L "$OLD_KEEP" ]; }; } || die "no old site was recorded"
  confirm "Put the old RAISE site back (${OLD}) and switch the new one off?"
  run "${SUDO[@]}" rm -f "/etc/nginx/sites-enabled/${NGINX_SITE}"
  run "${SUDO[@]}" mv -T "$OLD_KEEP" "$OLD"
  if [ "$DRY_RUN" -eq 0 ]; then reload_or_fail || die "nginx -t failed. Ask before doing anything else."; as_app rm -f "$OLD_RECORD"; fi
  log "OLD SITE RESTORED"
  exit 0
fi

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

# Another site must not already own these names, unless it is the old RAISE site.
OLD_SITE=""
for n in $NAMES; do
  for f in /etc/nginx/sites-enabled/* /etc/nginx/conf.d/*.conf; do
    [ -e "$f" ] || continue
    [ "$(basename "$f")" = "$NGINX_SITE" ] && continue
    if server_names "$f" | grep -qxF "$n"; then
      OTHERS="$(server_names "$f" | grep -vxF -e "$n" -e _ || true)"
      [ -z "$OTHERS" ] || die "${f} serves ${n} together with: $(printf '%s' "$OTHERS" | tr '\n' ' '). Not touching it. Ask the owner."
      [ "$REPLACE_OLD" -eq 1 ] || die "${n} is already served by ${f} (the old RAISE site). Re-run with --replace-old to take over."
      [ -z "$OLD_SITE" ] || [ "$OLD_SITE" = "$f" ] || die "two sites serve ${n}: ${OLD_SITE} and ${f}. Ask the owner."
      OLD_SITE="$f"
    fi
  done
done

NEW="$(mktemp)"
trap 'rm -f "$NEW"' EXIT
BODY="$(cat <<'EOF'
    root @@ROOT@@/frontend/dist;
    index index.html;
    client_max_body_size 12m;
    gzip on;
    gzip_types text/css application/javascript application/json image/svg+xml;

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

    location = /index.html {
        add_header Cache-Control "no-cache";
        add_header X-Content-Type-Options nosniff always;
        add_header X-Frame-Options SAMEORIGIN always;
        add_header Referrer-Policy strict-origin-when-cross-origin always;
    }

    location ~ /\.(?!well-known) {
        return 404;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
EOF
)"
FIRST_NAME="${NAMES%% *}"
{
  printf '# Managed by RAISEE deploy/04-nginx.sh. Standalone site, do not edit other sites from here.\n'
  if "${SUDO[@]}" test -s "/etc/letsencrypt/live/${FIRST_NAME}/fullchain.pem"; then
    [ "$NAMES" = "$FIRST_NAME" ] || die "a certificate exists for ${FIRST_NAME} only. Run test and final separately."
    printf 'server {\n    listen 80;\n    listen [::]:80;\n    server_name %s;\n    return 301 https://$host$request_uri;\n}\n' "$NAMES"
    printf 'server {\n    listen 443 ssl;\n    listen [::]:443 ssl;\n    server_name %s;\n    ssl_certificate /etc/letsencrypt/live/%s/fullchain.pem;\n    ssl_certificate_key /etc/letsencrypt/live/%s/privkey.pem;\n    ssl_protocols TLSv1.2 TLSv1.3;\n%s\n}\n' "$NAMES" "$FIRST_NAME" "$FIRST_NAME" "$BODY"
  else
    printf 'server {\n    listen 80;\n    listen [::]:80;\n    server_name %s;\n%s\n}\n' "$NAMES" "$BODY"
  fi
} >"$NEW"
sed -i "s|@@ROOT@@|${CURRENT_LINK}|; s|@@PORT@@|${APP_PORT}|g" "$NEW"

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
if [ -n "$OLD_SITE" ]; then
  confirm "Switch ${NAMES} from the old RAISE site (${OLD_SITE}) to the new one? It can be put back with --restore-old."
  [ ! -e "$OLD_KEEP" ] && [ ! -L "$OLD_KEEP" ] || die "${OLD_KEEP} already exists. Look at it first."
  printf '%s\n' "$OLD_SITE" | write_file_as_app "$OLD_RECORD" 600
  run "${SUDO[@]}" mv -T "$OLD_SITE" "$OLD_KEEP"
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
  if [ -n "$OLD_SITE" ]; then "${SUDO[@]}" mv -T "$OLD_KEEP" "$OLD_SITE"; as_app rm -f "$OLD_RECORD"; fi
  "${SUDO[@]}" nginx -t || warn "nginx -t still fails after restore: this is not caused by the raisee site. Do not reload; ask the owner."
  exit 1
fi
