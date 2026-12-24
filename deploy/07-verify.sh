#!/usr/bin/env bash
# 07-verify.sh  Checks the RAISEE deploy and compares every other site with the first inventory.
#
# Usage: ./07-verify.sh [--domain final|test] [--no-test-application] [--dry-run]
# Checks: PM2 app online, /health on port 3210 and through nginx, the public pages,
# API docs hidden, admin list protected, ticket sales still closed (read-only SQL),
# a test application and its status lookup (creates ONE row with organisation DEPLOY-CHECK;
# the script never deletes it, hide it in the admin dashboard), and the "after" inventory
# compared with the "before" one from 00-inventory.sh.
# Needs a previous: ./00-inventory.sh --label before
# Expected output: one PASS/FAIL/WARN line per check and a last line
#   "VERIFY OK: <n> passed" (exit 0) or "VERIFY FAILED: <n> failed" (exit 1).
# Undo: nothing to undo (read-only apart from the one test application).

set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=lib.sh
. "${HERE}/lib.sh"
parse_args "$@"
WHICH="final"; TEST_APP=1
set -- "${ARGS[@]}"
while [ "$#" -gt 0 ]; do
  case "$1" in
    --domain) WHICH="${2:?--domain needs final or test}"; shift ;;
    --no-test-application) TEST_APP=0 ;;
    *) die "unknown argument: $1" ;;
  esac
  shift
done

DOMAIN="$(conf_get "$CONF_FILE" DOMAIN)"; DOMAIN="${DOMAIN:-$DEFAULT_DOMAIN}"
TEST_DOMAIN="$(conf_get "$CONF_FILE" TEST_DOMAIN)"
case "$WHICH" in
  final) NAME="$DOMAIN" ;;
  test) NAME="$TEST_DOMAIN"; { [ -n "$NAME" ] && [ "$NAME" != "none" ]; } || die "no TEST_DOMAIN configured" ;;
  *) die "--domain must be final or test" ;;
esac

if [ "$DRY_RUN" -eq 1 ]; then
  log "DRY-RUN checks that would run against ${NAME}:"
  printf '  - pm2 %s online\n  - http://127.0.0.1:%s/health = 200 healthy\n  - https://%s/health, /, /en, /ar, /apply, /tickets, /contact, /robots.txt, /sitemap.xml = 200\n' "$PM2_NAME" "$APP_PORT" "$NAME"
  printf '  - /api/docs = 404, /api/v1/applications without login = 401\n  - feature flag ticket_sales = 0\n  - test application = 201 and status lookup = new\n  - inventory after vs before (other sites unchanged)\n'
  exit 0
fi

PASS=0; FAIL=0
pass() { PASS=$((PASS + 1)); printf 'PASS  %s\n' "$1"; }
fail() { FAIL=$((FAIL + 1)); printf 'FAIL  %s\n' "$1"; }
warn_line() { printf 'WARN  %s\n' "$1"; }
expect_code() { # label expected url [curl args...]
  local label="$1" want="$2" url="$3" got
  shift 3
  got="$(http_code "$@" "$url")"
  if [ "$got" = "$want" ]; then pass "${label} -> ${got}"; else fail "${label} -> ${got} (expected ${want})"; fi
}

# 1. process
if as_app pm2 jlist 2>/dev/null | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const l=JSON.parse(s.slice(s.indexOf("[")));process.exit(l.some(p=>p.name===process.argv[1]&&p.pm2_env.status==="online")?0:1)})' "$PM2_NAME"; then
  pass "pm2 ${PM2_NAME} is online"
else
  fail "pm2 ${PM2_NAME} is not online"
fi
if port_in_use "$APP_PORT"; then pass "port ${APP_PORT} is listening"; else fail "port ${APP_PORT} is not listening"; fi
if ss -Hltn "sport = :${APP_PORT}" | awk '{print $4}' | grep -qv '^127\.0\.0\.1:'; then
  warn_line "port ${APP_PORT} listens on all interfaces. Keep it closed in the AWS security group (only 80 and 443 open)."
fi

# 2. health, local and through nginx
HEALTH="$(curl -fs -m 10 "http://127.0.0.1:${APP_PORT}/health" || true)"
if printf '%s' "$HEALTH" | grep -q '"healthy"'; then pass "local /health is healthy (db and redis connected)"; else fail "local /health: ${HEALTH:-no answer}"; fi

BASE="https://${NAME}"
RESOLVE=(--resolve "${NAME}:443:127.0.0.1")
if ! "${SUDO[@]}" test -s "/etc/letsencrypt/live/${NAME}/fullchain.pem"; then
  warn_line "no certificate for ${NAME} yet: checking over plain http with a Host header"
  BASE="http://127.0.0.1"; RESOLVE=(-H "Host: ${NAME}")
fi
expect_code "nginx /health" 200 "${BASE}/health" "${RESOLVE[@]}"
for p in / /en /ar /apply /tickets /contact /robots.txt /sitemap.xml; do
  expect_code "page ${p}" 200 "${BASE}${p}" "${RESOLVE[@]}"
done
expect_code "api docs hidden" 404 "${BASE}/api/docs" "${RESOLVE[@]}"
expect_code "admin list needs login" 401 "${BASE}/api/v1/applications" "${RESOLVE[@]}"

# 3. ticket sales must still be closed
FLAG="$(as_app mysql --defaults-extra-file="$DBCNF_FILE" -N -e "SELECT is_enabled FROM feature_flags WHERE name='ticket_sales'" "$DB_NAME" 2>/dev/null || echo unreadable)"
if [ "$FLAG" = "0" ]; then pass "ticket_sales is closed"; else fail "ticket_sales flag is '${FLAG}' (expected 0)"; fi

# 4. test application
if [ "$TEST_APP" -eq 1 ]; then
  MAIL="deploy-check-$(date -u +%s)@example.com"
  BODY="$(printf '{"type":"startup","email":"%s","full_name":"Deploy Check","country":"Egypt","organisation":"DEPLOY-CHECK","consent":true,"answers":{"sector":"Test","stage":"Seed","need":["Investment"],"pitch":"Automatic deploy check. Ignore."}}' "$MAIL")"
  RESP="$(curl -s -m 20 "${RESOLVE[@]}" -H 'Content-Type: application/json' -d "$BODY" -w '\n%{http_code}' "${BASE}/api/v1/applications" || true)"
  CODE="$(printf '%s' "$RESP" | tail -n1)"
  REFC="$(printf '%s' "$RESP" | head -n1 | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{console.log(JSON.parse(s).data.ref_code||"")}catch(e){console.log("")}})')"
  if [ "$CODE" = "201" ] && [ -n "$REFC" ]; then pass "test application stored (code ${REFC})"; else fail "test application -> ${CODE:-none}"; fi
  if [ -n "$REFC" ]; then
    ST="$(curl -s -m 20 "${RESOLVE[@]}" -H 'Content-Type: application/json' -d "{\"ref_code\":\"${REFC}\",\"email\":\"${MAIL}\"}" "${BASE}/api/v1/applications/status" || true)"
    if printf '%s' "$ST" | grep -q '"new"'; then pass "status lookup returns 'new'"; else fail "status lookup: ${ST:-no answer}"; fi
  fi
else
  warn_line "test application skipped (--no-test-application)"
fi

# 5. other sites unchanged (the old RAISE site and our own domain are left out on purpose)
OLD_SITE="$(as_app cat "${SHARED_DIR}/old-raise-site" 2>/dev/null || true)"
section_of() {
  awk -v s="##SECTION $1" '$0==s{f=1;next} /^##SECTION /{f=0} f' "$2" \
    | grep -vF -e "$DOMAIN" -e "${OLD_SITE:-<none>}" | LC_ALL=C sort -u || true
}
INV_DIR="${INV_DIR:-${HOME}/raisee-inventory}"
BEFORE="$(cat "${INV_DIR}/latest-before.path" 2>/dev/null || true)"
if [ -z "$BEFORE" ] || [ ! -f "$BEFORE" ]; then
  fail "no 'before' inventory found. Other sites could not be compared."
else
  bash "${HERE}/00-inventory.sh" --label after --quiet --out-dir "$INV_DIR" >/dev/null
  AFTER="$(cat "${INV_DIR}/latest-after.path")"
  for sec in ports-others nginx-others nginx-server-names-others http-others pm2-others databases-others redis-databases-others services-others; do
    A="$(section_of "$sec" "$BEFORE")"
    B="$(section_of "$sec" "$AFTER")"
    LOST="$(LC_ALL=C comm -23 <(printf '%s\n' "$A") <(printf '%s\n' "$B") | grep -v '^$' || true)"
    ADDED="$(LC_ALL=C comm -13 <(printf '%s\n' "$A") <(printf '%s\n' "$B") | grep -v '^$' || true)"
    # Something that was there and is gone or different is a failure. New lines are usually
    # the MariaDB, Redis or certbot that step 01 installed.
    if [ -n "$LOST" ]; then fail "changed since before: ${sec}"; printf '%s\n' "$LOST" | sed 's/^/        was: /'; else pass "unchanged since before: ${sec}"; fi
    if [ -n "$ADDED" ]; then printf '%s\n' "$ADDED" | sed 's/^/        new: /'; fi
  done
fi

if [ "$FAIL" -eq 0 ]; then
  log "VERIFY OK: ${PASS} passed"
else
  printf '[07-verify.sh] VERIFY FAILED: %s failed, %s passed\n' "$FAIL" "$PASS" >&2
  exit 1
fi
