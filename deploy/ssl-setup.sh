#!/bin/bash
# deploy/ssl-setup.sh
# Install Let's Encrypt SSL + configure auto-renewal
set -e

read -p "Your domain (e.g. raise2026.com): " DOMAIN
read -p "Email for cert renewal notices: " EMAIL

echo "→ Installing Certbot..."
apt install -y certbot python3-certbot-nginx

echo "→ Requesting certificate for ${DOMAIN} and www.${DOMAIN}..."
certbot --nginx \
  -d ${DOMAIN} \
  -d www.${DOMAIN} \
  --email ${EMAIL} \
  --agree-tos \
  --non-interactive \
  --redirect

echo "→ Adding auto-renewal cron..."
(crontab -l 2>/dev/null; echo "0 2 * * * certbot renew --quiet && systemctl reload nginx") | crontab -

echo ""
echo "✅ SSL setup complete for ${DOMAIN}"
echo "   Certificate auto-renews every 90 days."
echo ""
echo "   Test: https://${DOMAIN}"
