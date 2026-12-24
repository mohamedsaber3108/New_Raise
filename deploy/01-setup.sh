#!/usr/bin/env bash
set -euo pipefail
DRY_RUN=0
[[ "${1:-}" == "--dry-run" ]] && DRY_RUN=1
run() { printf '+ %q ' "$@"; printf '\n'; (( DRY_RUN )) || "$@"; }
if id raisee >/dev/null 2>&1; then :; else run sudo useradd --system --create-home --home-dir /home/raisee --shell /bin/bash raisee; fi
if [[ -e /var/www/raisee && ! -d /var/www/raisee ]]; then echo 'STOP: /var/www/raisee is not a directory' >&2; exit 1; fi
run sudo install -d -o raisee -g raisee -m 0755 /var/www/raisee /var/www/raisee/releases /var/www/raisee/shared
if ss -ltn '( sport = :3210 )' | grep -q LISTEN; then echo 'STOP: port 3210 is already in use' >&2; exit 1; fi
for command in node npm nginx mysql redis-cli pm2; do command -v "$command" >/dev/null 2>&1 || echo "MISSING: $command"; done
printf 'setup check complete; dry_run=%s\n' "$DRY_RUN"
