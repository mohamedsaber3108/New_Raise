#!/usr/bin/env bash
set -euo pipefail
DRY_RUN=0
[[ "${1:-}" == "--dry-run" ]] && DRY_RUN=1
BACKUP=${2:-}
[[ -n "$BACKUP" && -r "$BACKUP" ]] || { echo 'Usage: 06-restore-test.sh [--dry-run] /path/to/backup.sql.gz' >&2; exit 2; }
if (( DRY_RUN )); then echo "would restore $BACKUP into temporary database raisee_restore_test"; exit 0; fi
mysql -e 'CREATE DATABASE IF NOT EXISTS raisee_restore_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
gzip -dc "$BACKUP" | mysql raisee_restore_test
count=$(mysql -NBe "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='raisee_restore_test'")
[[ "$count" -gt 0 ]] || { echo 'STOP: restore created no tables' >&2; exit 1; }
mysql -e 'DROP DATABASE raisee_restore_test'
printf 'restore test passed: %s tables\n' "$count"
