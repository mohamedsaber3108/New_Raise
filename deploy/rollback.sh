#!/usr/bin/env bash
# rollback.sh  Points RAISEE back to an earlier release. The database is never touched.
#
# Usage: ./rollback.sh --list
#        ./rollback.sh [--to RELEASE_NAME_OR_SHA_PREFIX] [--dry-run] [--yes]
# Without --to it goes to the release just before the current one.
# Switches /var/www/raisee/current, runs pm2 startOrReload raisee-api, checks /health. If the
# chosen release is not healthy, it switches back to the release that was current.
# Already on the target: prints "already on <release>" and exits 0.
# Releases are never deleted. Database changes made by newer migrations stay as they are;
# restore data only with the backup procedure in DEPLOY.md and only if the owner decides.
# Expected output ends with: "ROLLBACK OK <release-dir>".

# shellcheck disable=SC2016
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=lib.sh
. "${HERE}/lib.sh"
parse_args "$@"
TO=""; LIST=0
set -- "${ARGS[@]}"
while [ "$#" -gt 0 ]; do
  case "$1" in
    --to) TO="${2:?--to needs a value}"; shift ;;
    --list) LIST=1 ;;
    *) die "unknown argument: $1" ;;
  esac
  shift
done

CUR=""
if as_app test -L "$CURRENT_LINK" 2>/dev/null; then CUR="$(as_app readlink -f "$CURRENT_LINK")"; fi

mapfile -t ALL < <(as_app bash -c 'ls -1 "$1" 2>/dev/null | sort' _ "$RELEASES_DIR" || true)

if [ "$LIST" -eq 1 ]; then
  for r in "${ALL[@]}"; do
    mark=" "; [ "${RELEASES_DIR}/${r}" = "$CUR" ] && mark="*"
    printf '%s %s  %s\n' "$mark" "$r" "$(as_app cat "${RELEASES_DIR}/${r}/RELEASE_SHA" 2>/dev/null || echo '?')"
  done
  exit 0
fi

lock_or_die
[ -n "$CUR" ] || die "no current release found"
TARGET=""
if [ -n "$TO" ]; then
  case "$TO" in ''|*[!A-Za-z0-9._-]*) die "--to may contain only letters, digits, . _ -" ;; esac
  for r in "${ALL[@]}"; do
    SHA_OF="$(as_app cat "${RELEASES_DIR}/${r}/RELEASE_SHA" 2>/dev/null || true)"
    if [ "$r" = "$TO" ] || { [ -n "$SHA_OF" ] && [ "${SHA_OF#"$TO"}" != "$SHA_OF" ]; }; then TARGET="${RELEASES_DIR}/${r}"; fi
  done
  [ -n "$TARGET" ] || die "no release matches '${TO}'. Run ./rollback.sh --list"
else
  PREV=""
  for r in "${ALL[@]}"; do
    [ "${RELEASES_DIR}/${r}" = "$CUR" ] && break
    PREV="${RELEASES_DIR}/${r}"
  done
  [ -n "$PREV" ] || die "there is no release older than the current one"
  TARGET="$PREV"
fi
assert_scope "$TARGET"
as_app test -s "${TARGET}/frontend/dist/index.html" || die "${TARGET} has no built frontend"
as_app test -d "${TARGET}/backend/node_modules" || die "${TARGET} has no backend dependencies"

if [ "$TARGET" = "$CUR" ]; then
  log "already on $(basename "$TARGET")"
  exit 0
fi
log "current: $(basename "$CUR")  ->  target: $(basename "$TARGET")"
confirm "Switch RAISEE to $(basename "$TARGET")? The database stays as it is."

health_ok() {
  local out
  for _ in $(seq 1 15); do
    out="$(curl -fs -m 5 "http://127.0.0.1:${APP_PORT}/health" 2>/dev/null || true)"
    if printf '%s' "$out" | grep -q '"healthy"'; then return 0; fi
    sleep 2
  done
  return 1
}
switch_to() {
  as_app ln -sfn "$1" "${CURRENT_LINK}.new"
  as_app mv -T "${CURRENT_LINK}.new" "$CURRENT_LINK"
}
reload_app() {
  as_app bash -c 'cd "$1/backend" && pm2 startOrReload "$2" --update-env && pm2 save' _ "$CURRENT_LINK" "${SHARED_DIR}/ecosystem.config.js"
}

if [ "$DRY_RUN" -eq 1 ]; then
  log "DRY-RUN would switch current to ${TARGET}, reload ${PM2_NAME}, check /health, and switch back if unhealthy"
  exit 0
fi

switch_to "$TARGET"
reload_app
if health_ok; then
  log "ROLLBACK OK ${TARGET}"
else
  warn "target is not healthy. Switching back to $(basename "$CUR")."
  switch_to "$CUR"
  reload_app
  die "rollback to $(basename "$TARGET") failed its health check; restored $(basename "$CUR"). Read ${LOG_DIR}/api-err.log."
fi
