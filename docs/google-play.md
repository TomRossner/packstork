# Selling Premium through Google Play

The app side is done. It needs the Android app and a Play Console account. Until then, leave every `PLAY_*` setting empty: the Premium page says it isn't on sale.

## Before anything

- The Android app: a [Trusted Web Activity](https://developer.chrome.com/docs/android/trusted-web-activity/receive-payments-play-billing) for packstork.com with Play Billing turned on, uploaded to at least internal testing. The site has to name the app in `/.well-known/assetlinks.json`.
- A payments profile in Play Console.
- A price, and limits that fit it. The limits are in `src/lib/premium.ts`, and `/dashboard` shows what free and Premium members cost.
- Open-Meteo's free weather doesn't cover apps with subscriptions, so it needs its paid plan or another service.
- Someone who knows the law should read the Premium section of the Terms (`src/legal`).

## Setting it up

1. **The subscription.** In Play Console, under Monetize with Play > Subscriptions, create one, such as `premium`, with one auto-renewing base plan. One base plan only: the app shows the product's price, not a choice of plans.
2. **The service account.** In Google Cloud, turn on the Google Play Android Developer API, create a service account and a JSON key. In Play Console, under Users and permissions, invite its email with "View financial data" and "Manage orders and subscriptions" for the app. It can take a day to work.
3. **The settings** in the server's `.env`: `PLAY_PACKAGE_NAME`, `PLAY_PRODUCT_ID`, and `PLAY_SERVICE_ACCOUNT` from `base64 -w0 key.json`. Delete the key file afterwards.
4. **News from Google**, so a cancellation or refund counts at once rather than within a day. In Google Cloud, create a Pub/Sub topic and let `google-play-developer-notifications@system.gserviceaccount.com` publish to it. Add a push subscription to `https://packstork.com/api/play/notices` with authentication on. Put its audience in `PLAY_NOTICES_AUDIENCE` and its service account's email in `PLAY_NOTICES_EMAIL`. Then name the topic in Play Console, under Monetization setup.
5. **Try it** with a license tester's account, who pays nothing: buy, cancel, and let it renew. Test subscriptions renew every few minutes.
6. **Sell it:** set `PLAY_SALES="true"`.

On the trial site, nginx asks for a password before anything else, which Google's news can't give. Add this to `/etc/nginx/sites-available/premium.packstork.com.conf` above `location /`, or do without the news there:

```nginx
location = /api/play/notices {
    auth_basic off;
    proxy_pass http://packstork_premium;
    proxy_set_header Host $host;
}
```

## How it behaves

| In Google Play | In Packstork |
| --- | --- |
| Paid, or a failed payment that Google is still retrying | Premium |
| Canceled | Premium until the paid time ends |
| On hold, paused, ended or refunded | Free |
| Payment still pending | Free until it's confirmed |
| Bought with one Packstork account, opened with another | Stays with the first |
| The Packstork account is deleted | The subscription is stopped, and its record is deleted once Google confirms |
