#!/usr/bin/env bash
set -euo pipefail
DRY_RUN=0
[[ "${1:-}" == "--dry-run" ]] && DRY_RUN=1
ROOT=/var/www/raisee
RELEASE=${2:-$(date -u +%Y%m%d%H%M%S)}
SRC=${SRC:-$PWD}
run() { printf '+ %q ' "$@"; printf '\n'; (( DRY_RUN )) || "$@"; }
[[ -d "$SRC/backend" && -d "$SRC/frontend" ]] || { echo 'STOP: run from the repository root' >&2; exit 1; }
run sudo install -d -o raisee -g raisee "$ROOT/releases/$RELEASE/backend" "$ROOT/releases/$RELEASE/web"
run sudo rsync -a --delete --exclude=.env --exclude=node_modules "$SRC/backend/" "$ROOT/releases/$RELEASE/backend/"
run sudo rsync -a --delete "$SRC/frontend/dist/" "$ROOT/releases/$RELEASE/web/"
run sudo ln -sfn "$ROOT/shared/.env" "$ROOT/releases/$RELEASE/backend/.env"
run sudo chown -R raisee:raisee "$ROOT/releases/$RELEASE"
run sudo -u raisee npm --prefix "$ROOT/releases/$RELEASE/backend" ci --omit=dev
run sudo -u raisee npm --prefix "$ROOT/releases/$RELEASE/backend" run db:migrate
run sudo ln -sfn "$ROOT/releases/$RELEASE" "$ROOT/current"
if pm2 describe raisee-api >/dev/null 2>&1; then
  run sudo pm2 reload raisee-api --update-env
else
  run sudo pm2 start "$ROOT/current/backend/server.js" --name raisee-api --cwd "$ROOT/current/backend" --time
fi
if (( DRY_RUN )); then exit 0; fi
if curl -fsS --max-time 10 http://127.0.0.1:3210/health >/dev/null; then
  echo "release $RELEASE is healthy"
else
  echo "STOP: health failed; restore the previous current symlink and reload PM2" >&2
  exit 1
fi
