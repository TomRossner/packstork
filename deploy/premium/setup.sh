#!/usr/bin/env bash
# Sets up premium.packstork.com beside the live site, on the same VPS. Run as root, after adding its DNS record:
#   bash setup.sh
# It has its own user, folder, database, uploads, secrets and service. From the live site it only reads the
# settings file, for the API keys. Safe to run again: it keeps what's already there.
set -euo pipefail

NAME=packstork-premium
DIR=/srv/$NAME
DB=packstork_premium
HOST=premium.packstork.com
LIVE_ENV=/srv/duffle/shared/.env
HERE="$(cd "$(dirname "$0")" && pwd)"

[ "$(id -u)" -eq 0 ] || { echo "Run this as root." >&2; exit 1; }
[ -f "$LIVE_ENV" ] || { echo "No live settings at $LIVE_ENV." >&2; exit 1; }
getent ahostsv4 "$HOST" >/dev/null || { echo "$HOST has no DNS record yet. Add it, wait a few minutes and run this again." >&2; exit 1; }
if ss -ltn | grep -q '127.0.0.1:3001 ' && ! systemctl is-active --quiet $NAME; then
  echo "Something else is using port 3001." >&2; exit 1
fi
free_mb="$(awk '/MemAvailable/ {print int($2/1024)}' /proc/meminfo)"
if [ "$free_mb" -lt 2000 ]; then
  echo "Only ${free_mb} MB of memory is free. Building here could slow down or stop the live site." >&2
  read -r -p "Go on anyway? [y/N] " answer
  [ "$answer" = y ] || exit 1
fi

echo "==> User and folders"
id $NAME >/dev/null 2>&1 || useradd --system --create-home --home-dir $DIR --shell /bin/bash $NAME
install -d -o $NAME -g $NAME -m 750 $DIR
install -d -o $NAME -g $NAME $DIR/releases $DIR/shared $DIR/shared/uploads
install -o $NAME -g $NAME -m 755 "$HERE/update.sh" "$HERE/../deploy.sh" "$HERE/../ci-deploy.sh" $DIR/

if [ ! -f $DIR/shared/.env ]; then
  echo "==> Database and settings"
  password="$(openssl rand -hex 24)"
  cd /tmp
  sudo -u postgres psql -qtAc "SELECT 1 FROM pg_roles WHERE rolname='$DB'" | grep -q 1 || sudo -u postgres psql -qc "CREATE ROLE $DB LOGIN"
  echo "ALTER ROLE $DB PASSWORD '$password';" | sudo -u postgres psql -q
  sudo -u postgres psql -qtAc "SELECT 1 FROM pg_database WHERE datname='$DB'" | grep -q 1 || sudo -u postgres createdb -O $DB $DB
  # The live site's API keys, and nothing that leads to its data or sessions.
  (
    umask 077
    grep -vE '^[[:space:]]*(#|$|(export[[:space:]]+)?(DATABASE_URL|AUTH_URL|AUTH_SECRET|NEXT_SERVER_ACTIONS_ENCRYPTION_KEY|UPLOADS_DIR|S3_[A-Z_]*|CRON_SECRET|PREMIUM_TEST_SWITCH|PLANNER_DAILY_RUNS_ALL|TRANSLATION_DAILY_ALL|SEARCH_MONTHLY_LIMIT)=)' "$LIVE_ENV" > $DIR/shared/.env.new
    cat >> $DIR/shared/.env.new <<EOF
DATABASE_URL="postgresql://$DB:$password@127.0.0.1:5432/$DB"
AUTH_URL="https://$HOST"
AUTH_SECRET="$(openssl rand -base64 33)"
NEXT_SERVER_ACTIONS_ENCRYPTION_KEY="$(openssl rand -base64 32)"
UPLOADS_DIR="$DIR/shared/uploads"
CRON_SECRET="$(openssl rand -hex 32)"
PREMIUM_TEST_SWITCH="true"
PLANNER_DAILY_RUNS_ALL="20"
TRANSLATION_DAILY_ALL="20"
SEARCH_MONTHLY_LIMIT="200"
EOF
  )
  chown $NAME:$NAME $DIR/shared/.env.new
  mv $DIR/shared/.env.new $DIR/shared/.env
fi

echo "==> Service"
install -m 644 "$HERE/$NAME.service" /etc/systemd/system/
echo "$NAME ALL=(root) NOPASSWD: /usr/bin/systemctl restart $NAME" > /etc/sudoers.d/$NAME
chmod 440 /etc/sudoers.d/$NAME
visudo -cqf /etc/sudoers.d/$NAME
systemctl daemon-reload
systemctl enable --quiet $NAME
# Reminders, as on the live site.
echo "*/15 * * * * set -a; . $DIR/shared/.env; curl -fsS -X POST -H \"Authorization: Bearer \$CRON_SECRET\" http://127.0.0.1:3001/api/cron/reminders > /dev/null" | crontab -u $NAME -

echo "==> Building the app (a few minutes)"
sudo -u $NAME -H $DIR/update.sh

echo "==> Web address"
if [ ! -f /etc/nginx/$NAME.htpasswd ]; then
  site_password="$(openssl rand -hex 8)"
  printf 'tom:%s\n' "$(openssl passwd -apr1 "$site_password")" > /etc/nginx/$NAME.htpasswd
  chown root:www-data /etc/nginx/$NAME.htpasswd && chmod 640 /etc/nginx/$NAME.htpasswd
fi
# Kept when it's there, since certbot has added HTTPS to it.
if [ ! -f /etc/nginx/sites-available/$HOST.conf ]; then
  install -m 644 "$HERE/$HOST.conf" /etc/nginx/sites-available/
  ln -sfn /etc/nginx/sites-available/$HOST.conf /etc/nginx/sites-enabled/$HOST.conf
  # Never leave nginx with a file it can't load: the live site uses it too.
  nginx -t || { rm /etc/nginx/sites-enabled/$HOST.conf /etc/nginx/sites-available/$HOST.conf; echo "nginx refused the new site, so it was taken out again." >&2; exit 1; }
  systemctl reload nginx
fi
certbot --nginx -d $HOST --redirect --non-interactive --keep-until-expiring

if [ ! -f $DIR/.ssh/authorized_keys ]; then
  echo "==> Key for GitHub Actions"
  key="$(mktemp -d)"
  ssh-keygen -q -t ed25519 -N '' -C github-actions-premium -f "$key/id"
  install -d -o $NAME -g $NAME -m 700 $DIR/.ssh
  echo "restrict,command=\"$DIR/update.sh\" $(cat "$key/id.pub")" > $DIR/.ssh/authorized_keys
  chown $NAME:$NAME $DIR/.ssh/authorized_keys && chmod 600 $DIR/.ssh/authorized_keys
  cat <<EOF

Now open https://github.com/TomRossner/packstork/settings/environments, choose "premium", and add:

Secret VPS_SSH_KEY:
$(cat "$key/id")

Variable VPS_KNOWN_HOSTS:
packstork.com $(cut -d' ' -f1,2 /etc/ssh/ssh_host_ed25519_key.pub)

This key isn't kept anywhere else.
EOF
  rm -rf "$key"
fi

echo
echo "==> Ready: https://$HOST"
[ -z "${site_password:-}" ] || echo "    Name: tom   Password: $site_password   (write it down, it isn't shown again)"
