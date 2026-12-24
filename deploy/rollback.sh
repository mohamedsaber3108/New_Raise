#!/usr/bin/env bash
set -euo pipefail
DRY_RUN=0
[[ "${1:-}" == "--dry-run" ]] && DRY_RUN=1
RELEASE=${2:-}
[[ -n "$RELEASE" ]] || { echo 'Usage: rollback.sh [--dry-run] RELEASE' >&2; exit 2; }
TARGET=/var/www/raisee/releases/$RELEASE
[[ -d "$TARGET" ]] || { echo "STOP: release not found: $TARGET" >&2; exit 1; }
if (( DRY_RUN )); then echo "would point /var/www/raisee/current to $TARGET and reload raisee-api"; exit 0; fi
sudo ln -sfn "$TARGET" /var/www/raisee/current
sudo pm2 reload raisee-api --update-env
curl -fsS --max-time 10 http://127.0.0.1:3210/health >/dev/null
printf 'rollback passed: %s\n' "$RELEASE"
