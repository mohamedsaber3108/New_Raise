#!/usr/bin/env bash
set -euo pipefail
DRY_RUN=0
[[ "${1:-}" == "--dry-run" ]] && DRY_RUN=1
printf 'host: '; hostname
printf 'time: '; date -u +%FT%TZ
printf '\nports:\n'; ss -ltnp || true
printf '\npm2:\n'; pm2 list 2>/dev/null || true
printf '\nnginx sites:\n'; find /etc/nginx/sites-enabled -maxdepth 1 -type l -printf '%f -> %l\n' 2>/dev/null || true
printf '\nweb roots:\n'; find /var/www -maxdepth 1 -mindepth 1 -type d -printf '%p\n' 2>/dev/null || true
printf '\ndatabases:\n'; mysql -NBe 'SHOW DATABASES' 2>/dev/null || true
printf '\nredis:\n'; systemctl is-active redis-server 2>/dev/null || true
printf '\nspace:\n'; df -h / /var/www 2>/dev/null || true
printf '\ndry_run=%s\n' "$DRY_RUN"
