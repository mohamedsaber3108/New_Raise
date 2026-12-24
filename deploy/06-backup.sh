#!/usr/bin/env bash
set -euo pipefail
DRY_RUN=0
[[ "${1:-}" == "--dry-run" ]] && DRY_RUN=1
OUT=/var/backups/raisee
STAMP=$(date -u +%Y%m%d%H%M%S)
run() { printf '+ %q ' "$@"; printf '\n'; (( DRY_RUN )) || "$@"; }
run sudo install -d -m 0700 -o raisee -g raisee "$OUT"
run sudo -u raisee mysqldump --single-transaction --quick --routines --events raisee_db | gzip -9 > /dev/null
if (( DRY_RUN )); then exit 0; fi
sudo -u raisee mysqldump --single-transaction --quick --routines --events raisee_db | gzip -9 | sudo tee "$OUT/raisee_db-$STAMP.sql.gz" >/dev/null
sudo chmod 600 "$OUT/raisee_db-$STAMP.sql.gz"
find "$OUT" -type f -name 'raisee_db-*.sql.gz' -mtime +14 -delete
printf 'backup: %s\n' "$OUT/raisee_db-$STAMP.sql.gz"
