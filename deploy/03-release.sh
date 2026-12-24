#!/usr/bin/env bash
# 03-release.sh  Builds and publishes one release. Reverts by itself if the health check fails.
#
# Usage: ./03-release.sh [--ref BRANCH|TAG|SHA] [--force] [--dry-run] [--yes]
# Steps: backup (06-backup.sh) -> fetch source -> unpack into releases/<time>-<sha7> ->
#   npm ci (backend, frontend) -> frontend build -> database migrate (first run also seeds the
#   first admin and disables the demo accounts) -> switch the "current" symlink ->
#   pm2 startOrReload raisee-api -> check http://127.0.0.1:3210/health.
# The frontend is built before the migration, so a failed build never touches the database.
# If the health check or the process check fails, the symlink goes back to the previous
# release and the app is reloaded again. Database changes are NOT undone (migrations must
# be additive); the pre-release backup is in /var/www/raisee/backups.
# Run twice with the same commit: the second run says "already deployed" and exits 0
# (use --force to rebuild).
# Expected output ends with: "RELEASE OK <release-dir> <sha>".
# Undo: ./rollback.sh (see DEPLOY.md).

# shellcheck disable=SC2016
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=lib.sh
. "${HERE}/lib.sh"
parse_args "$@"
REF=""; FORCE=0
set -- "${ARGS[@]}"
while [ "$#" -gt 0 ]; do
  case "$1" in
    --ref) REF="${2:?--ref needs a value}"; shift ;;
    --force) FORCE=1 ;;
    *) die "unknown argument: $1" ;;
  esac
  shift
done
lock_or_die

STEP="start"
SWITCHED=0
on_exit() {
  local rc=$?
  if [ "$rc" -ne 0 ]; then
    printf '[03-release.sh] FAILED at step: %s (exit %s)\n' "$STEP" "$rc" >&2
    if [ "$SWITCHED" -eq 0 ]; then printf 'The current release was not changed.\n' >&2; fi
  fi
}
trap on_exit EXIT

STEP="checks"
if [ "$DRY_RUN" -eq 0 ]; then
  [ -f "$SETUP_MARKER" ] || die "run 01-setup.sh first"
  as_app test -f "$ENV_FILE" || die "run 02-env.sh first"
fi
for tool in git node pm2; do
  if ! have "$tool"; then
    if [ "$DRY_RUN" -eq 1 ]; then warn "${tool} is missing (a real run would stop here)"; else die "${tool} is missing (01-setup.sh installs it)"; fi
  fi
done
REPO_URL="$(conf_get "$CONF_FILE" REPO_URL)"
DEFAULT_REF="$(conf_get "$CONF_FILE" DEFAULT_REF)"
REF="${REF:-${DEFAULT_REF:-main}}"
case "$REF" in ''|-*|*[!A-Za-z0-9._/-]*) die "invalid --ref value" ;; esac
if [ "$DRY_RUN" -eq 0 ] && [ -z "$REPO_URL" ]; then die "REPO_URL missing in ${CONF_FILE}"; fi
STAMP="$(timestamp)"

STEP="backup"
log "step 1/9: backup"
if [ "$DRY_RUN" -eq 1 ]; then
  bash "${HERE}/06-backup.sh" --dry-run --tag pre-release
else
  bash "${HERE}/06-backup.sh" --tag pre-release
fi

STEP="fetch source"
log "step 2/9: fetch ${REF}"
if [ "$DRY_RUN" -eq 1 ] && ! as_app test -d "${SRC_DIR}/.git" 2>/dev/null; then
  log "DRY-RUN would clone ${REPO_URL:-<repo url>} into ${SRC_DIR} and resolve ${REF}"
  SHA="0000000000000000000000000000000000000000"
else
  if ! as_app test -d "${SRC_DIR}/.git"; then
    run as_app git clone --no-checkout "$REPO_URL" "$SRC_DIR"
  else
    run as_app git -C "$SRC_DIR" fetch --prune --tags origin
  fi
  SHA="$(as_app git -C "$SRC_DIR" rev-parse --verify "origin/${REF}^{commit}" 2>/dev/null || as_app git -C "$SRC_DIR" rev-parse --verify "${REF}^{commit}" 2>/dev/null || true)"
  [ -n "$SHA" ] || die "cannot resolve ${REF} in the repository"
fi
log "commit: ${SHA}"

PREV_TARGET=""
if as_app test -L "$CURRENT_LINK" 2>/dev/null; then PREV_TARGET="$(as_app readlink -f "$CURRENT_LINK")"; fi
if [ -n "$PREV_TARGET" ] && [ "$FORCE" -eq 0 ] && [ "$(as_app cat "${PREV_TARGET}/RELEASE_SHA" 2>/dev/null || true)" = "$SHA" ]; then
  log "already deployed: ${SHA}. Use --force to rebuild."
  trap - EXIT
  exit 0
fi

REL="${RELEASES_DIR}/${STAMP}-${SHA:0:7}"
assert_scope "$REL"
[ ! -e "$REL" ] || die "${REL} already exists"

STEP="unpack"
log "step 3/9: unpack into ${REL}"
run as_app mkdir "$REL"
run as_app bash -c 'set -euo pipefail; git -C "$1" archive "$2" | tar -x -C "$3"; printf "%s\n" "$2" > "$3/RELEASE_SHA"' _ "$SRC_DIR" "$SHA" "$REL"
run as_app ln -s "$ENV_FILE" "${REL}/backend/.env"

STEP="npm ci backend"
log "step 4/9: backend dependencies (npm ci)"
run as_app bash -c 'cd "$1/backend" && npm ci --no-audit --no-fund' _ "$REL"

STEP="frontend build"
log "step 5/9: frontend dependencies and build"
STRIPE_PK="$(conf_get "$ENV_FILE" STRIPE_PUBLISHABLE_KEY)"
run as_app bash -c 'cd "$1/frontend" && npm ci --no-audit --no-fund && VITE_API_URL=/api/v1 VITE_SITE_URL="https://$3" VITE_STRIPE_PUBLISHABLE_KEY="$2" NODE_OPTIONS=--max-old-space-size=1536 npm run build' _ "$REL" "$STRIPE_PK" "$(conf_get "$CONF_FILE" DOMAIN)"
if [ "$DRY_RUN" -eq 0 ]; then as_app test -s "${REL}/frontend/dist/index.html" || die "frontend build produced no dist/index.html"; fi

STEP="migrate"
log "step 6/9: database migrations"
run as_app bash -c 'cd "$1/backend" && NODE_ENV=production npx sequelize-cli db:migrate' _ "$REL"
run as_app bash -c 'cd "$1/backend" && NODE_ENV=production npx sequelize-cli db:migrate:status' _ "$REL"
if ! as_app test -f "${SHARED_DIR}/.seeded" 2>/dev/null; then
  log "first release: creating the first admin and disabling the old demo accounts"
  run as_app bash -c 'cd "$1/backend" && NODE_ENV=production npx sequelize-cli db:seed:all && node scripts/disable-default-admins.js && touch "$2"' _ "$REL" "${SHARED_DIR}/.seeded"
fi

STEP="write pm2 config"
write_file_as_app "${SHARED_DIR}/ecosystem.config.js" 640 <<EOF
module.exports = {
  apps: [{
    name: '${PM2_NAME}',
    cwd: '${CURRENT_LINK}/backend',
    script: 'server.js',
    exec_mode: 'fork',
    instances: 1,
    autorestart: true,
    max_memory_restart: '450M',
    env: { NODE_ENV: 'production' },
    out_file: '${LOG_DIR}/api-out.log',
    error_file: '${LOG_DIR}/api-err.log',
    merge_logs: true,
    time: true,
  }],
};
EOF

health_ok() {
  local out
  for _ in $(seq 1 15); do
    out="$(curl -fs -m 5 "http://127.0.0.1:${APP_PORT}/health" 2>/dev/null || true)"
    if printf '%s' "$out" | grep -q '"healthy"'; then return 0; fi
    sleep 2
  done
  return 1
}

serving_release() {
  # Prints the real backend folder of the running process.
  local pid
  pid="$(as_app pm2 pid "$PM2_NAME" 2>/dev/null | head -n1 || true)"
  case "$pid" in ''|0|*[!0-9]*) return 1 ;; esac
  as_app readlink -f "/proc/${pid}/cwd"
}

reload_app() {
  as_app bash -c 'cd "$1/backend" && pm2 startOrReload "$2" --update-env && pm2 save' _ "$CURRENT_LINK" "${SHARED_DIR}/ecosystem.config.js"
}

switch_to() {
  as_app ln -sfn "$1" "${CURRENT_LINK}.new"
  as_app mv -T "${CURRENT_LINK}.new" "$CURRENT_LINK"
}

STEP="switch and reload"
log "step 7/9: switch current -> ${REL} and reload ${PM2_NAME}"
if [ "$DRY_RUN" -eq 1 ]; then
  log "DRY-RUN would switch the symlink, run pm2 startOrReload, wait for /health, and revert on failure"
else
  SWITCHED=1
  switch_to "$REL"
  reload_app
  log "step 8/9: health check"
  OK=0
  if health_ok; then
    RUNNING="$(serving_release || true)"
    if [ "$RUNNING" = "${REL}/backend" ]; then OK=1; else warn "process serves '${RUNNING}', expected '${REL}/backend'"; fi
  fi
  if [ "$OK" -ne 1 ]; then
    warn "health check failed. Going back to the previous release."
    if [ -n "$PREV_TARGET" ]; then
      switch_to "$PREV_TARGET"
      reload_app
      if health_ok; then
        die "release failed and was reverted to ${PREV_TARGET}. Read ${LOG_DIR}/api-err.log."
      fi
      die "release failed and the reverted app is NOT healthy either. Run 07-verify.sh and read ${LOG_DIR}/api-err.log."
    else
      as_app pm2 stop "$PM2_NAME" || true
      die "first release failed. ${PM2_NAME} was stopped (nothing else was touched). Read ${LOG_DIR}/api-err.log."
    fi
  fi
  as_app bash -c 'printf "%s %s %s\n" "$1" "$2" "$3" >> "$4"' _ "$STAMP" "$SHA" "$REL" "${SHARED_DIR}/release.history"
fi

STEP="boot persistence and cron"
log "step 9/9: start on boot and daily backup (first release only)"
if [ ! -f "/etc/systemd/system/pm2-${APP_USER}.service" ]; then
  run_root env "PATH=${PATH}" pm2 startup systemd -u "$APP_USER" --hp "$APP_ROOT"
fi
if [ "$DRY_RUN" -eq 1 ]; then
  bash "${HERE}/06-backup.sh" --install-cron --dry-run
else
  bash "${HERE}/06-backup.sh" --install-cron
fi

trap - EXIT
log "RELEASE OK ${REL} ${SHA}"
