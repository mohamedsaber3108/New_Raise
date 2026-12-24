#!/usr/bin/env bash
set -euo pipefail
DRY_RUN=0
[[ "${1:-}" == "--dry-run" ]] && DRY_RUN=1
DOMAIN=${DOMAIN:-raise.usamif.com}
FILE=/etc/nginx/sites-available/raisee
run() { printf '+ %q ' "$@"; printf '\n'; (( DRY_RUN )) || "$@"; }
if (( DRY_RUN )); then echo "would configure $DOMAIN in $FILE"; exit 0; fi
sudo install -d -m 0755 /etc/nginx/sites-available /etc/nginx/sites-enabled
sudo tee "$FILE" >/dev/null <<EOF
server {
    listen 80;
    server_name $DOMAIN;
    root /var/www/raisee/current/web;
    index index.html;
    client_max_body_size 20M;
    location ^~ /assets/ { expires 1y; add_header Cache-Control "public, immutable"; try_files \$uri =404; }
    location = /index.html { add_header Cache-Control "no-cache"; }
    location /api/ { proxy_pass http://127.0.0.1:3210; proxy_set_header Host \$host; proxy_set_header X-Real-IP \$remote_addr; proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for; proxy_set_header X-Forwarded-Proto \$scheme; }
    location /socket.io/ { proxy_pass http://127.0.0.1:3210; proxy_http_version 1.1; proxy_set_header Upgrade \$http_upgrade; proxy_set_header Connection "upgrade"; proxy_set_header Host \$host; }
    location / { try_files \$uri \$uri/ /index.html; }
    location ~ /\. { deny all; }
}
EOF
sudo ln -sfn "$FILE" /etc/nginx/sites-enabled/raisee
if sudo nginx -t; then sudo systemctl reload nginx; else sudo rm -f /etc/nginx/sites-enabled/raisee; echo 'STOP: nginx test failed; removed raisee site' >&2; exit 1; fi
