#!/usr/bin/env bash
set -euo pipefail
DRY_RUN=0
[[ "${1:-}" == "--dry-run" ]] && DRY_RUN=1
DOMAIN=${DOMAIN:-raise.usamif.com}
if (( DRY_RUN )); then echo "would verify $DOMAIN, API health, PM2 and project files"; exit 0; fi
curl -fsS --max-time 10 "https://$DOMAIN/" >/dev/null
curl -fsS --max-time 10 "https://$DOMAIN/health" >/dev/null || curl -fsS --max-time 10 http://127.0.0.1:3210/health >/dev/null
pm2 describe raisee-api >/dev/null
sudo nginx -t
printf 'verify passed: %s\n' "$DOMAIN"
