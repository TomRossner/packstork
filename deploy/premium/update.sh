#!/usr/bin/env bash
# Deploys the premium branch to premium.packstork.com. Run as the packstork-premium user, or by GitHub Actions,
# whose key may run only this. At low priority, so a build here doesn't slow the live site.
set -euo pipefail
export APP_DIR=/srv/packstork-premium BRANCH=premium PORT=3001 SERVICE=packstork-premium
if [ -n "${SSH_ORIGINAL_COMMAND:-}" ]; then
  exec nice -n 15 "$APP_DIR/ci-deploy.sh"
fi
exec nice -n 15 "$APP_DIR/deploy.sh"
