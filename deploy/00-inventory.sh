#!/usr/bin/env bash
# 00-inventory.sh  READ-ONLY inventory of the server before and after the RAISEE deploy.
#
# Usage: ./00-inventory.sh [--label before|after] [--out-dir DIR] [--quiet] [--dry-run]
# Reads: listening ports, PM2 apps, nginx sites, databases, Redis databases,
# running services, disk and memory, and the HTTP status of every other site.
# Writes: one text file in DIR (default ~/raisee-inventory). Changes nothing else.
# Expected output: sections starting with "##SECTION name" and a final line
#   "Inventory saved: <file>". The sections named *-others are compared by 07-verify.sh.

# shellcheck disable=SC2016
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=lib.sh
. "${HERE}/lib.sh"

parse_args "$@"
LABEL="before"
OUT_DIR="${INV_DIR:-${HOME}/raisee-inventory}"
QUIET=0
set -- "${ARGS[@]}"
while [ "$#" -gt 0 ]; do
  case "$1" in
    --label) LABEL="${2:?--label needs a value}"; shift ;;
    --out-dir) OUT_DIR="${2:?--out-dir needs a value}"; shift ;;
    --quiet) QUIET=1 ;;
    *) die "unknown argument: $1" ;;
  esac
  shift
done
case "$LABEL" in before|after) ;; *) die "--label must be before or after" ;; esac

FINAL_DOMAIN="$(conf_get "$CONF_FILE" DOMAIN)"
FINAL_DOMAIN="${FINAL_DOMAIN:-$DEFAULT_DOMAIN}"
OWN_REDIS_DB="$(conf_get "$ENV_FILE" REDIS_DB)"

section() { printf '\n##SECTION %s\n' "$1"; }

nginx_files() {
  local f
  for f in /etc/nginx/sites-enabled/* /etc/nginx/conf.d/*.conf; do
    [ -e "$f" ] || continue
    case "$(basename "$f")" in "${NGINX_SITE}"|"${NGINX_SITE}".conf) continue ;; esac
    printf '%s\n' "$f"
  done
}

collect() {
  section meta
  printf 'host=%s\nutc=%s\nlabel=%s\n' "$(hostname)" "$(date -u +%FT%TZ)" "$LABEL"
  grep -m1 PRETTY_NAME /etc/os-release || true
  uname -r

  section resources
  df -hP / /var/www 2>/dev/null || true
  free -m || true
  printf 'cpus=%s\n' "$(nproc)"

  section runtimes
  for c in node npm pm2 git nginx certbot mysql mariadb redis-server psql; do
    if have "$c"; then printf '%s: ' "$c"; { "$c" --version 2>&1 || "$c" -v 2>&1; } | head -n1; else printf '%s: not installed\n' "$c"; fi
  done

  section ports-others
  ss -Hltn 2>/dev/null | awk '{print $4}' | grep -v ":${APP_PORT}\$" | sort -u || true

  section ports-detail
  if "${SUDO[@]}" -n true 2>/dev/null; then "${SUDO[@]}" -n ss -ltnp 2>/dev/null || true; else ss -ltn 2>/dev/null || true; fi

  section nginx-others
  while IFS= read -r f; do sha256sum "$f" 2>/dev/null || printf 'unreadable %s\n' "$f"; done < <(nginx_files)

  section nginx-server-names-others
  while IFS= read -r f; do grep -hE '^\s*server_name\s' "$f" 2>/dev/null || true; done < <(nginx_files) | sed 's/^\s*//' | sort -u || true

  section http-others
  while IFS= read -r f; do grep -hE '^\s*server_name\s' "$f" 2>/dev/null || true; done < <(nginx_files) \
    | sed 's/^\s*server_name\s*//; s/;//' | tr ' ' '\n' | grep -E '^[a-z0-9.-]+\.[a-z]{2,}$' | sort -u \
    | while IFS= read -r n; do
        [ "$n" = "$FINAL_DOMAIN" ] && continue
        printf '%s %s\n' "$n" "$(http_code "https://${n}/")"
      done || true

  section pm2-others
  if have pm2 && have node; then
    for h in "${HOME}"/.pm2 /home/*/.pm2 /root/.pm2; do
      [ -f "$h/pm2.pid" ] || continue
      pid="$(cat "$h/pm2.pid" 2>/dev/null || true)"
      if [ -z "$pid" ] || ! kill -0 "$pid" 2>/dev/null; then continue; fi
      owner="$(stat -c %U "$h")"
      [ "$owner" = "$APP_USER" ] && continue
      printf 'pm2home=%s\n' "$h"
      if [ "$owner" = "$(id -un)" ]; then
        PM2_HOME="$h" pm2 jlist 2>/dev/null | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{JSON.parse(s.slice(s.indexOf("["))).forEach(p=>console.log(p.name,p.pm2_env.status))}catch(e){console.log("unparsed")}})' || true
      else
        printf '(owned by %s, not read: needs that user)\n' "$owner"
      fi
    done
  else
    printf 'pm2 or node not installed\n'
  fi

  section databases-others
  if have mysql && "${SUDO[@]}" -n mysql -N -e 'SELECT 1' >/dev/null 2>&1; then
    "${SUDO[@]}" -n mysql -N -e 'SHOW DATABASES' | grep -Ev "^(information_schema|performance_schema|mysql|sys|${DB_NAME}|${DB_NAME}_restore_test)\$" | sort || true
  else
    printf 'mysql: unavailable without a password prompt\n'
  fi
  if have psql && "${SUDO[@]}" -n -u postgres psql -Atqc 'SELECT 1' >/dev/null 2>&1; then
    "${SUDO[@]}" -n -u postgres psql -Atqc 'SELECT datname FROM pg_database WHERE NOT datistemplate ORDER BY 1' | sed 's/^/postgres:/'
  fi

  section redis-databases-others
  if have redis-cli; then
    redis-cli INFO keyspace 2>/dev/null | grep -E '^db[0-9]+:' | cut -d: -f1 | { if [ -n "$OWN_REDIS_DB" ]; then grep -vx "db${OWN_REDIS_DB}"; else cat; fi; } || printf 'redis: unavailable or none\n'
  else
    printf 'redis-cli not installed\n'
  fi

  section services-others
  systemctl list-units --type=service --state=running --no-legend 2>/dev/null | awk '{print $1}' | grep -v '^pm2-raisee' | sort || true

  section raisee-footprint
  printf 'user_exists=%s\n' "$(id "$APP_USER" >/dev/null 2>&1 && echo yes || echo no)"
  printf 'dir_exists=%s\n' "$([ -d "$APP_ROOT" ] && echo yes || echo no)"
  printf 'port_%s_listening=%s\n' "$APP_PORT" "$(port_in_use "$APP_PORT" && echo yes || echo no)"
  printf 'nginx_site_exists=%s\n' "$([ -e "/etc/nginx/sites-available/${NGINX_SITE}" ] && echo yes || echo no)"
  if have mysql && "${SUDO[@]}" -n mysql -N -e 'SELECT 1' >/dev/null 2>&1; then
    printf 'db_exists=%s\n' "$("${SUDO[@]}" -n mysql -N -e "SHOW DATABASES LIKE '${DB_NAME}'" | grep -qx "$DB_NAME" && echo yes || echo no)"
  else
    printf 'db_exists=unknown\n'
  fi
}

if [ "$DRY_RUN" -eq 1 ]; then
  log "would write ${OUT_DIR}/inventory-${LABEL}-<time>.txt. Showing the content on screen only."
  collect
  exit 0
fi

mkdir -p "$OUT_DIR"
chmod 700 "$OUT_DIR"
OUT_FILE="${OUT_DIR}/inventory-${LABEL}-$(timestamp).txt"
collect >"$OUT_FILE" 2>&1
if [ "$QUIET" -eq 0 ]; then cat "$OUT_FILE"; fi
printf '%s\n' "$OUT_FILE" >"${OUT_DIR}/latest-${LABEL}.path"
log "Inventory saved: ${OUT_FILE}"
