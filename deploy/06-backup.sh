#!/usr/bin/env bash
# 06-backup.sh  Backs up the RAISEE database and config. Keeps 14 days by default.
#
# Usage: ./06-backup.sh [--tag NAME] [--keep DAYS] [--install-cron] [--dry-run]
# Writes to /var/www/raisee/backups (mode 600, owner raisee):
#   raisee-db-<tag>-<time>.sql.gz      mysqldump of database raisee only
#   raisee-config-<tag>-<time>.tar.gz  shared/.env, deploy.conf, db.cnf
# Each file is checked (gzip test, size above 0). Old raisee-db-* and raisee-config-*
# files older than --keep days are removed; no other file is touched.
# --install-cron adds /etc/cron.d/raisee-backup: 03:17 every day, runs as user raisee.
# Expected output ends with: "BACKUP OK <path> <bytes>".
# Undo: nothing to undo. Remove the cron file with the command in DEPLOY.md.

# shellcheck disable=SC2016
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=lib.sh
. "${HERE}/lib.sh"
parse_args "$@"
TAG="manual"; KEEP=14; INSTALL_CRON=0
set -- "${ARGS[@]}"
while [ "$#" -gt 0 ]; do
  case "$1" in
    --tag) TAG="${2:?--tag needs a value}"; shift ;;
    --keep) KEEP="${2:?--keep needs a value}"; shift ;;
    --install-cron) INSTALL_CRON=1 ;;
    *) die "unknown argument: $1" ;;
  esac
  shift
done
case "$TAG" in ''|*[!A-Za-z0-9_-]*) die "--tag may contain only letters, digits, - and _" ;; esac
case "$KEEP" in ''|*[!0-9]*) die "--keep must be a number of days" ;; esac
[ "$KEEP" -ge 1 ] || die "--keep must be at least 1"

if [ "$INSTALL_CRON" -eq 1 ]; then
  CRON_FILE="/etc/cron.d/raisee-backup"
  LINE="17 3 * * * ${APP_USER} /bin/bash ${CURRENT_LINK}/deploy/06-backup.sh --tag daily >> ${LOG_DIR}/backup.log 2>&1"
  if [ -f "$CRON_FILE" ] && grep -qxF "$LINE" "$CRON_FILE"; then
    log "cron already installed"
  else
    if [ "$DRY_RUN" -eq 1 ]; then
      log "DRY-RUN would write ${CRON_FILE}: ${LINE}"
    else
      printf '# Managed by RAISEE deploy/06-backup.sh\n%s\n' "$LINE" | "${SUDO[@]}" tee "$CRON_FILE" >/dev/null
      "${SUDO[@]}" chmod 644 "$CRON_FILE"
      log "cron installed: ${CRON_FILE}"
    fi
  fi
  exit 0
fi

if [ "$DRY_RUN" -eq 0 ]; then
  [ -f "$SETUP_MARKER" ] || die "run 01-setup.sh first"
  have mysqldump || die "mysqldump is not installed"
fi

STAMP="$(timestamp)"
DB_FILE="${BACKUP_DIR}/raisee-db-${TAG}-${STAMP}.sql.gz"
CFG_FILE="${BACKUP_DIR}/raisee-config-${TAG}-${STAMP}.tar.gz"
assert_scope "$DB_FILE"; assert_scope "$CFG_FILE"

log "dumping database ${DB_NAME} to ${DB_FILE}"
if [ "$DRY_RUN" -eq 1 ]; then
  log "DRY-RUN would run mysqldump (single transaction, routines) for ${DB_NAME} only, then config tar, then prune files older than ${KEEP} days"
  exit 0
fi

as_app bash -c 'set -euo pipefail; umask 077
  mysqldump --defaults-extra-file="$1" --single-transaction --routines --triggers --no-tablespaces "$2" | gzip -9 > "$3"
  gzip -t "$3"
  tar -czf "$4" -C "$5" .env deploy.conf db.cnf
  gzip -t "$4"' _ "$DBCNF_FILE" "$DB_NAME" "$DB_FILE" "$CFG_FILE" "$SHARED_DIR"

SIZE="$(as_app stat -c %s "$DB_FILE")"
[ "$SIZE" -gt 0 ] || die "backup file is empty: ${DB_FILE}"

as_app find "$BACKUP_DIR" -maxdepth 1 -type f \( -name 'raisee-db-*.sql.gz' -o -name 'raisee-config-*.tar.gz' \) -mtime "+${KEEP}" -delete
log "BACKUP OK ${DB_FILE} ${SIZE}"
