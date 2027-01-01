# The Premium trial, premium.packstork.com

The `premium` branch runs on the same VPS as the live site, and shares none of its data.

| | Live | Trial |
| --- | --- | --- |
| Branch | `master` | `premium` |
| User and folder | `duffle`, `/srv/duffle` | `packstork-premium`, `/srv/packstork-premium` |
| Database | `duffle` | `packstork_premium`, empty at first |
| Port and service | 3000, `duffle` | 3001, `packstork-premium` |
| Who can open it | Everyone | Whoever has the name and password nginx asks for |

Accounts on the live site don't exist here, so sign up again. The two share the API keys for AI, search, maps, flights and email, and what they cost, so the trial has lower daily and monthly limits in its settings. Emails it sends are real. It has no backups.

## Setting it up

1. Add a DNS record for `packstork.com`: type `CNAME`, name `premium`, points to `packstork.com`. It must go to the VPS directly, as `packstork.com` does.
2. In Google Cloud, add `https://premium.packstork.com/api/auth/callback/google` to the sign-in client's authorized redirect URIs, and `https://premium.packstork.com/*` to the websites of the browser Maps key.
3. On the VPS, as root:

   ```bash
   rm -rf /tmp/packstork-premium
   git clone --depth 1 --branch premium https://github.com/TomRossner/packstork.git /tmp/packstork-premium
   bash /tmp/packstork-premium/deploy/premium/setup.sh
   ```

   It builds the app, adds HTTPS, and ends with the site's password and what to paste in step 4.
4. In the GitHub repo, under Settings > Environments > `premium`, add the secret `VPS_SSH_KEY` and the variable `VPS_KNOWN_HOSTS` it printed. Let only the `premium` branch deploy there. From then on, each push to `premium` that passes the checks is put on the site.

## Using it

Open Premium in your account menu. The test switch turns Premium on or off for your own account, and can clear this month's use. `PREMIUM_TEST_SWITCH` in the trial's settings turns it on, and it must never be set on the live site.

## Keeping up with master

`.github/workflows/premium.yml`, on `master`, merges every push to `master` into `premium`. When the two changed the same lines it stops, changes nothing, and the run fails: merge `master` into `premium` by hand.

Anything new from `master` that uses AI also has to take from the person's monthly allowance (`src/lib/monthly-use.ts`). A new file reader that still calls `takeAiRead` doesn't compile here, on purpose: use `takeFileRead`.

## Taking it away

```bash
systemctl disable --now packstork-premium
crontab -u packstork-premium -r
rm /etc/nginx/sites-enabled/premium.packstork.com.conf && nginx -t && systemctl reload nginx
```

That stops the site and keeps its data. Delete the database `packstork_premium`, the user and `/srv/packstork-premium` only when nothing in them is needed.
