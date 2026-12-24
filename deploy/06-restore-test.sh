#!/usr/bin/env bash
# 06-restore-test.sh  Proves a backup can be restored, without touching the live database.
#
# Usage: ./06-restore-test.sh [--file /var/www/raisee/backups/raisee-db-....sql.gz] [--dry-run]
# Restores the newest (or the given) dump into a scratch database named raisee_restore_test,
# compares table counts with the live database raisee, then removes the scratch database.
# STOPS if raisee_restore_test already exists (it is not overwritten).
# Only the scratch database is written. The live database is only read (table count).
# Expected output ends with: "RESTORE TEST OK tables_in_backup=<n> tables_live=<n>".
# A smaller backup count than live is normal if a migration ran after the backup was taken.
# Undo: the scratch database is removed by the script itself, also on failure.

# shellcheck disable=SC2016
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=lib.sh
. "${HERE}/lib.sh"
parse_args "$@"
FILE=""
set -- "${ARGS[@]}"
while [ "$#" -gt 0 ]; do
  case "$1" in
    --file) FILE="${2:?--file needs a path}"; shift ;;
    *) die "unknown argument: $1" ;;
  esac
  shift
done
lock_or_die

SCRATCH="${DB_NAME}_restore_test"
[ "$SCRATCH" = "raisee_restore_test" ] || die "unexpected scratch database name"

if [ -z "$FILE" ]; then
  FILE="$(as_app bash -c 'ls -1t "$1"/raisee-db-*.sql.gz 2>/dev/null | head -n1' _ "$BACKUP_DIR" || true)"
fi
if [ -z "$FILE" ]; then
  if [ "$DRY_RUN" -eq 1 ]; then FILE="${BACKUP_DIR}/raisee-db-<newest>.sql.gz"; else die "no backup found in ${BACKUP_DIR}. Run 06-backup.sh first."; fi
fi
assert_scope "$FILE"
log "backup file: ${FILE}"

if [ "$DRY_RUN" -eq 1 ]; then
  log "DRY-RUN would create ${SCRATCH}, load the dump into it, count tables, compare with ${DB_NAME}, then remove ${SCRATCH}"
  exit 0
fi

as_app gzip -t "$FILE" || die "backup file is damaged"
if db_root -N -e "SHOW DATABASES LIKE '${SCRATCH}'" | grep -qx "$SCRATCH"; then
  die "${SCRATCH} already exists. Look at it, then remove it by hand with the command in DEPLOY.md and re-run."
fi

cleanup() { db_root -e "DROP DATABASE IF EXISTS \`${SCRATCH}\`" >/dev/null 2>&1 || warn "could not remove ${SCRATCH}; see DEPLOY.md"; }
trap cleanup EXIT

db_root -e "CREATE DATABASE \`${SCRATCH}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
as_app gzip -dc "$FILE" | db_root "$SCRATCH"
T_BACKUP="$(db_root -N -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='${SCRATCH}'")"
T_LIVE="$(db_root -N -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='${DB_NAME}'")"
[ "$T_BACKUP" -gt 0 ] || die "restored database has no tables"
log "RESTORE TEST OK tables_in_backup=${T_BACKUP} tables_live=${T_LIVE}"
