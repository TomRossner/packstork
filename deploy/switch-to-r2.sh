#!/usr/bin/env bash
# Moves the live site's uploads from the VPS disk to Cloudflare R2. Run once, as root, with the keys in
# /srv/duffle/shared/r2.env (see "Uploads in Cloudflare R2" in deploy/README.md):
#   bash /srv/duffle/current/deploy/switch-to-r2.sh
# The app stops for the last part of the copy, usually seconds. If anything fails, it goes back to the disk.
# The files on the disk stay where they are.
set -euo pipefail

DIR=/srv/duffle
ENV_FILE=$DIR/shared/.env
KEYS=$DIR/shared/r2.env
OLD=$DIR/shared/.env.before-r2

[ "$(id -u)" -eq 0 ] || { echo "Run this as root." >&2; exit 1; }
[ -f "$KEYS" ] || { echo "Put the R2 keys in $KEYS first." >&2; exit 1; }
chown duffle:duffle "$KEYS" && chmod 600 "$KEYS"
for name in S3_ENDPOINT S3_BUCKET S3_ACCESS_KEY_ID S3_SECRET_ACCESS_KEY; do
  grep -qE "^$name=\"?[^\"[:space:]]+\"?$" "$KEYS" || { echo "$name is missing in $KEYS, or not in the form $name=\"value\"." >&2; exit 1; }
done
if grep -qE '^S3_BUCKET="?[^"[:space:]]' "$ENV_FILE"; then echo "The live site already uses a bucket." >&2; exit 1; fi
# No deploy may start the app while it's stopped here.
exec 9>>"$DIR/deploy.lock"
flock -n 9 || { echo "A deploy is running. Try again when it's done." >&2; exit 1; }

cd $DIR/current
copy() { sudo -u duffle node --env-file="$ENV_FILE" --env-file="$KEYS" scripts/uploads-r2.mjs copy "$@"; }

echo "==> Copying while the site stays up"
copy

echo "==> Stopping the site for the last files"
cp -p "$ENV_FILE" "$OLD"
back() {
  echo "!! Something failed, so the site goes back to the files on the disk." >&2
  cp -p "$OLD" "$ENV_FILE"
  systemctl restart duffle
  exit 1
}
trap back ERR INT TERM
systemctl stop duffle
copy --exact
sed -i -E '/^S3_(ENDPOINT|BUCKET|ACCESS_KEY_ID|SECRET_ACCESS_KEY|REGION)=/d' "$ENV_FILE"
{ echo; grep -E '^S3_(ENDPOINT|BUCKET|ACCESS_KEY_ID|SECRET_ACCESS_KEY)=' "$KEYS"; echo 'S3_REGION="auto"'; } >> "$ENV_FILE"
systemctl start duffle
healthy=
for _ in $(seq 1 30); do
  if curl -fsS http://127.0.0.1:3000/api/health >/dev/null 2>&1; then healthy=yes; break; fi
  sleep 2
done
[ -n "$healthy" ]
trap - ERR INT TERM

echo "==> Backups from R2"
install -o duffle -g duffle -m 755 deploy/backup.sh $DIR/backup.sh
sudo -u duffle $DIR/backup.sh
rm "$KEYS"
echo "==> Done. New files go to R2. Open a document and a photo in the app to check."
echo "    The old files are still in $DIR/shared/uploads."
