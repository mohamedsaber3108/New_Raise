#!/usr/bin/env bash
# deploy.sh  Runs the whole RAISEE deploy in order and stops at the first problem.
#
# Usage: ./deploy.sh            first deploy or an update, as the normal server user (not root)
#        ./deploy.sh --check    looks only, changes nothing
# Order: inventory -> setup -> .env -> release on port 3210 -> restore test -> asks you ->
#   switch the domain -> certificate -> verify. The public site changes only after you say yes.
# Safe to run again after a stop: finished steps are skipped.

set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=lib.sh
. "${HERE}/lib.sh"
[ "$(id -u)" -ne 0 ] || die "run this as your normal user (ubuntu), without sudo"
sudo true  # not "sudo -v": that asks for a password on EC2
title() { printf '\n===== %s\n' "$*"; }

# The domain must already point here. This is what stops a deploy on the wrong server.
MY_IP="$(curl -fs -m 10 https://checkip.amazonaws.com 2>/dev/null | tr -d '[:space:]' || true)"
DNS_IP="$(getent ahostsv4 "$DEFAULT_DOMAIN" | awk 'NR==1{print $1}' || true)"
log "this server: ${MY_IP:-unknown}   ${DEFAULT_DOMAIN} points to: ${DNS_IP:-nothing}"
if [ -z "$MY_IP" ] || [ -z "$DNS_IP" ]; then confirm "Could not compare the addresses. Are you sure this is the new RAISE server?"
elif [ "$MY_IP" != "$DNS_IP" ]; then die "wrong server: ${DEFAULT_DOMAIN} does not point here. Nothing was changed."; fi

if [ "${1:-}" = "--check" ]; then
  title "Inventory (read only)"; "${HERE}/00-inventory.sh" --label before
  title "Setup plan (nothing is changed)"; "${HERE}/01-setup.sh" --dry-run || true
  exit 0
fi
[ "$#" -eq 0 ] || die "unknown argument: $1"

if [ ! -f "$SETUP_MARKER" ] || [ ! -f "${HOME}/raisee-inventory/latest-before.path" ]; then
  title "1/8 Inventory"; "${HERE}/00-inventory.sh" --label before --quiet
fi
title "2/8 Setup"; "${HERE}/01-setup.sh"
title "3/8 Settings"; "${HERE}/02-env.sh"
title "4/8 Release"; "${HERE}/03-release.sh"
title "5/8 Backup and restore test"; "${HERE}/06-backup.sh" --tag deploy; "${HERE}/06-restore-test.sh"
title "6/8 Domain"; "${HERE}/04-nginx.sh" --replace-old
title "7/8 Certificate"; "${HERE}/05-ssl.sh"
title "8/8 Verify"; "${HERE}/07-verify.sh"
