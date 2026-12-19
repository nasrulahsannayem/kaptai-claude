#!/usr/bin/env bash
set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$APP_DIR"

echo "=== Kaptai Eco Valley Deploy ($APP_DIR) ==="

if command -v git >/dev/null 2>&1 && [ -d .git ]; then
  git -c safe.directory="$APP_DIR" pull origin main
fi

npm install
npm run db:seed-admin
npm run build

if pm2 describe kaptai >/dev/null 2>&1; then
  pm2 restart kaptai --update-env
else
  pm2 start ecosystem.config.cjs
fi

pm2 save
echo "=== Deployment Complete (Port 3009) ==="
