#!/usr/bin/env bash
# 05-ssl.sh  Gets a Let's Encrypt certificate for the RAISEE domain(s) only.
#
# Usage: ./05-ssl.sh [--domains test|final|both] [--dry-run] [--yes]
# Needs 04-nginx.sh done for the same names. Before asking certbot, it checks that every name
# resolves to this server's public IP; if not it STOPS and tells you what DNS shows.
# Certbot is limited to the names given (-d) and only edits the raisee nginx site.
# Prompts: public IP of this server (or set RAISEE_SERVER_IP), certificate e-mail.
# Run twice: if the certificate already exists the run is skipped.
# Expected output ends with: "SSL OK" and one "certificate present: <name>" line per name.
# Undo: see "Undo step 05" in DEPLOY.md (certbot delete for these names only).

set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=lib.sh
. "${HERE}/lib.sh"
parse_args "$@"
WHICH="final"
set -- "${ARGS[@]}"
while [ "$#" -gt 0 ]; do
  case "$1" in
    --domains) WHICH="${2:?--domains needs test, final or both}"; shift ;;
    *) die "unknown argument: $1" ;;
  esac
  shift
done
lock_or_die

if ! have certbot; then
  if [ "$DRY_RUN" -eq 1 ]; then warn "certbot is missing (a real run would stop here)"; else die "certbot is missing (01-setup.sh installs it)"; fi
fi
DOMAIN="$(conf_get "$CONF_FILE" DOMAIN)"; DOMAIN="${DOMAIN:-$DEFAULT_DOMAIN}"
TEST_DOMAIN="$(conf_get "$CONF_FILE" TEST_DOMAIN)"
case "$WHICH" in
  final) NAMES="$DOMAIN" ;;
  test) NAMES="$TEST_DOMAIN" ;;
  both) NAMES="${DOMAIN} ${TEST_DOMAIN}" ;;
  *) die "--domains must be test, final or both" ;;
esac
{ [ -n "$NAMES" ] && [ "$NAMES" != "none" ]; } || die "no domain to process"
if [ ! -L "/etc/nginx/sites-enabled/${NGINX_SITE}" ]; then
  if [ "$DRY_RUN" -eq 1 ]; then warn "nginx site not installed yet (a real run would stop here)"; else die "run 04-nginx.sh first"; fi
fi

# Old RAISE certificate still valid and already used by the new site: nothing to ask or request.
if [ "$DRY_RUN" -eq 0 ] && [ "$WHICH" != both ] && "${SUDO[@]}" test -s "/etc/letsencrypt/live/${NAMES}/fullchain.pem" \
  && "${SUDO[@]}" grep -q "/etc/letsencrypt/live/${NAMES}/" "/etc/nginx/sites-available/${NGINX_SITE}"; then
  log "certificate present: ${NAMES} (already in use)"
  log "SSL OK"
  exit 0
fi

RAISEE_SERVER_IP="${RAISEE_SERVER_IP:-}"
ask RAISEE_SERVER_IP "Public (Elastic) IP of THIS server"
CERT_EMAIL="${RAISEE_CERT_EMAIL:-}"
ask CERT_EMAIL "E-mail for certificate notices"
check_value CERT_EMAIL "$CERT_EMAIL"
case "$RAISEE_SERVER_IP" in *[!0-9.]*|'') [ "$DRY_RUN" -eq 1 ] || die "server IP must be an IPv4 address" ;; esac

TODO=()
for n in $NAMES; do
  case "$n" in *[!a-z0-9.-]*|.*|*..*) die "invalid domain name: $n" ;; esac
  RESOLVED="$(getent ahostsv4 "$n" | awk 'NR==1{print $1}' || true)"
  if [ "$RESOLVED" != "$RAISEE_SERVER_IP" ]; then
    if [ "$DRY_RUN" -eq 1 ]; then
      warn "DNS check would FAIL: ${n} resolves to '${RESOLVED:-nothing}', this server is ${RAISEE_SERVER_IP}"
    else
      die "DNS for ${n} points to '${RESOLVED:-nothing}', not ${RAISEE_SERVER_IP}. Fix DNS, wait, re-run."
    fi
  fi
  TODO+=("$n")
done

# One certificate for all names of this run (the first name is the certificate name).
FIRST="${TODO[0]}"
if "${SUDO[@]}" test -s "/etc/letsencrypt/live/${FIRST}/fullchain.pem"; then
  "${SUDO[@]}" grep -q "/etc/letsencrypt/live/${FIRST}/" "/etc/nginx/sites-available/${NGINX_SITE}" || die "a certificate exists but the site does not use it. Run 04-nginx.sh again."
  log "certificate present: ${FIRST} (skipped, already issued)"
else
  DARGS=()
  for n in "${TODO[@]}"; do DARGS+=(-d "$n"); done
  log "requesting one certificate for: ${TODO[*]}"
  run "${SUDO[@]}" certbot --nginx "${DARGS[@]}" --non-interactive --agree-tos -m "$CERT_EMAIL" --redirect --keep-until-expiring
  if [ "$DRY_RUN" -eq 0 ]; then
    "${SUDO[@]}" nginx -t || die "nginx -t failed after certbot. Do not reload. Restore with the file saved in ${BACKUP_DIR}."
    log "certificate present: ${FIRST}"
  fi
fi

if [ "$DRY_RUN" -eq 0 ]; then "${SUDO[@]}" systemctl reload nginx; fi
log "SSL OK"
