#!/usr/bin/env bash
# shellcheck disable=SC2034,SC2016,SC1003
# (SC2034: variables are used by the scripts that source this file. SC2016: bash -c bodies use
# positional arguments on purpose, so no value is spliced into the command text.)
# Shared helpers for the RAISEE deploy scripts. Sourced, never run directly.
# Scope: user "raisee", directory /var/www/raisee, nginx site "raisee", database "raisee".

APP_USER="raisee"
APP_ROOT="/var/www/raisee"
APP_PORT="3210"
PM2_NAME="raisee-api"
DB_NAME="raisee"
DB_USER="raisee"
NGINX_SITE="raisee"
DEFAULT_DOMAIN="raise.usamif.com"
DEFAULT_REPO="https://github.com/mohamedsaber3108/New_Raise.git"
DEFAULT_BRANCH="deps/security-refresh"
SHARED_DIR="${APP_ROOT}/shared"
RELEASES_DIR="${APP_ROOT}/releases"
BACKUP_DIR="${APP_ROOT}/backups"
LOG_DIR="${APP_ROOT}/logs"
SRC_DIR="${APP_ROOT}/src"
CURRENT_LINK="${APP_ROOT}/current"
ENV_FILE="${SHARED_DIR}/.env"
CONF_FILE="${SHARED_DIR}/deploy.conf"
DBCNF_FILE="${SHARED_DIR}/db.cnf"
SETUP_MARKER="${APP_ROOT}/.setup-complete"

DRY_RUN=0
ASSUME_YES=0
ARGS=()

# Always sudo, also as root: as_app needs "sudo -u raisee", and "-n" below is a sudo option.
SUDO=(sudo)

# Never stop without saying where.
trap 'printf "[%s] STOPPED: command failed at line %s\n" "$(basename "$0")" "$LINENO" >&2' ERR

log()  { printf '[%s] %s\n' "$(basename "$0")" "$*"; }
warn() { printf '[%s] WARNING: %s\n' "$(basename "$0")" "$*" >&2; }
die()  { printf '[%s] STOP: %s\n' "$(basename "$0")" "$*" >&2; exit 1; }
have() { command -v "$1" >/dev/null 2>&1; }

usage() {
  # Prints the leading comment block of the calling script.
  sed -n '2,/^$/p' "$0" | sed 's/^# \{0,1\}//'
  exit 0
}

# Sets DRY_RUN, ASSUME_YES and ARGS (all other arguments, in order).
parse_args() {
  ARGS=()
  while [ "$#" -gt 0 ]; do
    case "$1" in
      --dry-run) DRY_RUN=1 ;;
      --yes|-y) ASSUME_YES=1 ;;
      -h|--help) usage ;;
      *) ARGS+=("$1") ;;
    esac
    shift
  done
  if [ "$DRY_RUN" -eq 1 ]; then log "DRY-RUN: nothing will be changed. Read-only checks still run."; fi
}

# Runs a command, or only prints it under --dry-run. No eval.
run() {
  if [ "$DRY_RUN" -eq 1 ]; then
    printf 'DRY-RUN would run: %s\n' "$*"
  else
    "$@"
  fi
}

run_root() { run "${SUDO[@]}" "$@"; }

# Runs a command as the project user (no sudo when already that user).
as_app() {
  if [ "$(id -un)" = "$APP_USER" ]; then
    "$@"
  else
    # From "/", because raisee may not enter the operator's home folder (mode 750 on Ubuntu),
    # and node, pm2 and find all fail in a folder they cannot read.
    (cd / && "${SUDO[@]}" -u "$APP_USER" -H "$@")
  fi
}

user_exists() { id "$APP_USER" >/dev/null 2>&1; }

# Refuse to touch any path outside /var/www/raisee.
assert_scope() {
  local p
  p="$(realpath -m -- "$1")"
  case "$p" in
    "$APP_ROOT"|"$APP_ROOT"/*) return 0 ;;
    *) die "path outside ${APP_ROOT}: $p" ;;
  esac
}

confirm() {
  if [ "$ASSUME_YES" -eq 1 ] || [ "$DRY_RUN" -eq 1 ]; then return 0; fi
  [ -t 0 ] || die "confirmation needed but no terminal. Re-run with --yes."
  local a
  read -r -p "$1 [y/N] " a
  a="$(printf '%s' "$a" | tr -d '[:space:][:cntrl:]' | tr '[:upper:]' '[:lower:]')"
  case "$a" in y|yes) return 0 ;; *) die "cancelled by operator (you typed: '${a}'). Type y and Enter, or run again with --yes." ;; esac
}

# ask VAR "question" [default]. Uses the environment value if already set.
ask() {
  local var="$1" q="$2" def="${3:-}" cur val
  cur="${!var:-}"
  if [ -n "$cur" ]; then return 0; fi
  if [ "$DRY_RUN" -eq 1 ]; then
    printf -v "$var" '%s' "${def:-<asked at run time>}"
    return 0
  fi
  [ -t 0 ] || { [ -n "$def" ] && { printf -v "$var" '%s' "$def"; return 0; }; die "no terminal and ${var} not set"; }
  read -r -p "${q}${def:+ [${def}]}: " val
  printf -v "$var" '%s' "${val:-$def}"
  [ -n "${!var}" ] || die "${var} is required"
}

# ask_secret VAR "question" [optional]. Input is hidden and never echoed back.
ask_secret() {
  local var="$1" q="$2" optional="${3:-}" cur val
  cur="${!var:-}"
  if [ -n "$cur" ]; then return 0; fi
  if [ "$DRY_RUN" -eq 1 ]; then printf -v "$var" '%s' ""; return 0; fi
  [ -t 0 ] || { [ -n "$optional" ] && { printf -v "$var" '%s' ""; return 0; }; die "no terminal and ${var} not set"; }
  read -r -s -p "${q}${optional:+ (optional, Enter to skip)}: " val
  printf '\n'
  printf -v "$var" '%s' "$val"
  if [ -z "$optional" ] && [ -z "$val" ]; then die "${var} is required"; fi
}

# Values written into .env must not contain quotes, backslashes or newlines.
check_value() {
  case "$2" in
    *"'"*|*'\'*|*$'\n'*|*$'\r'*) die "$1 contains a quote, backslash or newline. Use another value." ;;
  esac
}

# conf_get FILE KEY -> prints value (read as project user; empty when missing).
conf_get() {
  local file="$1" key="$2"
  user_exists || return 0
  as_app test -r "$file" 2>/dev/null || return 0
  as_app grep -m1 "^${key}=" "$file" 2>/dev/null | cut -d= -f2- | sed "s/^'//; s/'\$//" || true
}

# write_file_as_app DEST MODE  (content on stdin). Atomic, owned by raisee.
write_file_as_app() {
  local dest="$1" mode="$2" tmp
  assert_scope "$dest"
  tmp="${dest}.tmp.$$"
  if [ "$DRY_RUN" -eq 1 ]; then
    cat >/dev/null
    printf 'DRY-RUN would write %s (mode %s)\n' "$dest" "$mode"
    return 0
  fi
  as_app bash -c 'umask 077; cat > "$1"' _ "$tmp"
  as_app chmod "$mode" "$tmp"
  as_app mv -f "$tmp" "$dest"
}

# server_names FILE -> every name the nginx file answers for, one per line.
server_names() {
  "${SUDO[@]}" sed 's/#.*//' "$1" 2>/dev/null | tr '\n' ' ' | grep -oE '(^|[;{[:space:]])server_name[[:space:]][^;]*;' \
    | sed -E 's/^.*server_name[[:space:]]+//; s/;$//' | tr -s ' \t' '\n' | grep -v '^$' | sort -u || true
}

timestamp() { date -u +%Y%m%d-%H%M%S; }

lock_or_die() {
  exec 9>"/tmp/raisee-deploy.$(id -u).lock" || die "cannot open lock file"
  flock -n 9 || die "another raisee deploy script is running"
}

# Port listener check without -p so no sudo is needed.
port_in_use() { ss -Hltn "sport = :$1" 2>/dev/null | grep -q .; }

http_code() { curl -s -o /dev/null -m 15 -w '%{http_code}' "$@" || true; }

db_root() { "${SUDO[@]}" mysql "$@"; }
