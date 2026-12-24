#!/usr/bin/env bash
set -euo pipefail
DRY_RUN=0
[[ "${1:-}" == "--dry-run" ]] && DRY_RUN=1
DOMAIN=${DOMAIN:-raise.usamif.com}
if (( DRY_RUN )); then echo "would request a certificate for $DOMAIN"; exit 0; fi
resolved=$(getent ahostsv4 "$DOMAIN" | awk 'NR==1 {print $1}')
public=$(curl -fsS --max-time 10 https://checkip.amazonaws.com)
[[ "$resolved" == "$public" ]] || { echo "STOP: DNS $resolved does not match this server $public" >&2; exit 1; }
sudo certbot --nginx -d "$DOMAIN" --redirect
sudo nginx -t
sudo systemctl reload nginx
