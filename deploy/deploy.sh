#!/usr/bin/env bash
# Build a new release on the VPS, switch to it, and roll back if it fails the health check.
# Run as the duffle user:  /srv/duffle/deploy.sh   (optionally BRANCH=some-branch)
# GitHub Actions runs it through ci-deploy.sh with COMMIT=<sha>, which deploys exactly that commit of
# BRANCH, and does nothing when it's already live, older than what's live, or changes nothing in the app.
set -euo pipefail

APP_DIR="${APP_DIR:-/srv/duffle}"
REPO="${REPO:-https://github.com/TomRossner/packstork.git}"
BRANCH="${BRANCH:-master}"
COMMIT="${COMMIT:-}"
PORT="${PORT:-3000}"
SERVICE="${SERVICE:-duffle}"
KEEP="${KEEP:-5}"

# One deploy at a time, whoever starts it.
exec 9>"$APP_DIR/deploy.lock"
flock -n 9 || { echo "==> Waiting for another deploy to finish"; flock -w 900 9; }

release="$APP_DIR/releases/$(date -u +%Y%m%d%H%M%S)"
previous="$(readlink -f "$APP_DIR/current" 2>/dev/null || true)"

echo "==> Cloning ${COMMIT:-$BRANCH} into $release"
if [ -n "$COMMIT" ]; then
  # All commits but no file contents yet, so commits can be compared.
  git clone --quiet --filter=blob:none --no-checkout --single-branch --branch "$BRANCH" "$REPO" "$release"
  skip() { echo "==> Nothing to deploy: $1"; rm -rf "$release"; exit 0; }

  if ! git -C "$release" merge-base --is-ancestor "$COMMIT" "origin/$BRANCH"; then
    echo "!! $COMMIT is not on $BRANCH." >&2
    rm -rf "$release"
    exit 1
  fi
  live="$(git -C "$previous" rev-parse HEAD 2>/dev/null || true)"
  if [ -n "$live" ] && git -C "$release" merge-base --is-ancestor "$live" "origin/$BRANCH" 2>/dev/null; then
    [ "$live" != "$COMMIT" ] || skip "${COMMIT:0:7} is already live."
    ! git -C "$release" merge-base --is-ancestor "$COMMIT" "$live" || skip "a newer commit, ${live:0:7}, is live."
    changed="$(git -C "$release" diff --no-renames --name-only "$live" "$COMMIT" -- . \
      ':(exclude,glob)*.md' ':(exclude)deploy' ':(exclude).github' ':(exclude).agents' ':(exclude).claude')"
    [ -n "$changed" ] || skip "only docs or deploy files changed since ${live:0:7}."
  fi
  git -C "$release" checkout --quiet --detach "$COMMIT"
else
  git clone --quiet --depth 1 --branch "$BRANCH" "$REPO" "$release"
fi
ln -sfn "$APP_DIR/shared/.env" "$release/.env"

cd "$release"
set -a
# shellcheck disable=SC1091
. "$APP_DIR/shared/.env"
set +a

echo "==> Installing dependencies"
npm ci --no-audit --no-fund
npx prisma generate

echo "==> Applying migrations and building"
NODE_ENV=production npm run build

echo "==> Switching to the new release"
ln -sfn "$release" "$APP_DIR/current.tmp"
mv -Tf "$APP_DIR/current.tmp" "$APP_DIR/current"
sudo /usr/bin/systemctl restart "$SERVICE"

echo "==> Waiting for /api/health"
for _ in $(seq 1 30); do
  if curl -fsS "http://127.0.0.1:$PORT/api/health" >/dev/null 2>&1; then
    echo "==> Live: $(basename "$release")"
    # Keep the newest $KEEP releases.
    ls -1dt "$APP_DIR"/releases/*/ | tail -n +"$((KEEP + 1))" | xargs -r rm -rf
    exit 0
  fi
  sleep 2
done

echo "!! Health check failed." >&2
if [ -n "$previous" ] && [ -d "$previous" ]; then
  echo "!! Rolling back to $(basename "$previous"). Database migrations are not reverted." >&2
  ln -sfn "$previous" "$APP_DIR/current.tmp"
  mv -Tf "$APP_DIR/current.tmp" "$APP_DIR/current"
  sudo /usr/bin/systemctl restart "$SERVICE"
fi
echo "!! Logs: journalctl -u $SERVICE -n 100" >&2
exit 1
