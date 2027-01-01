import { importPKCS8, SignJWT } from "jose";
import { readPurchase, type Purchase } from "@/lib/play-billing";

/* Calls to the Google Play Developer API, as the service account in PLAY_SERVICE_ACCOUNT. */

const API = "https://androidpublisher.googleapis.com/androidpublisher/v3/applications";
const SCOPE = "https://www.googleapis.com/auth/androidpublisher";
const TIMEOUT_MS = 15_000;

/** The app and subscription on Google Play, or null when that isn't set up here. */
export function playSettings() {
  const packageName = process.env.PLAY_PACKAGE_NAME?.trim();
  const productId = process.env.PLAY_PRODUCT_ID?.trim();
  const account = process.env.PLAY_SERVICE_ACCOUNT?.trim();
  return packageName && productId && account ? { packageName, productId, account } : null;
}

/** Whether new people can buy Premium. Off, what was already bought still counts and renews. */
export const premiumOnSale = () => playSettings() !== null && process.env.PLAY_SALES?.trim() === "true";

function settings() {
  const found = playSettings();
  if (!found) throw new Error("Google Play isn't set up");
  return found;
}

let access: { token: string; until: number } | null = null;

async function accessToken() {
  if (access && access.until > Date.now()) return access.token;
  const account = JSON.parse(Buffer.from(settings().account, "base64").toString("utf8")) as { client_email: string; private_key: string };
  const assertion = await new SignJWT({ scope: SCOPE })
    .setProtectedHeader({ alg: "RS256", typ: "JWT" })
    .setIssuer(account.client_email)
    .setAudience("https://oauth2.googleapis.com/token")
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(await importPKCS8(account.private_key, "RS256"));
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Google refused the service account (${response.status})`);
  const { access_token, expires_in } = (await response.json()) as { access_token: string; expires_in: number };
  access = { token: access_token, until: Date.now() + (expires_in - 60) * 1000 };
  return access_token;
}

async function call(path: string, body?: object) {
  return fetch(`${API}/${encodeURIComponent(settings().packageName)}/purchases/${path}`, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${await accessToken()}`, ...(body ? { "Content-Type": "application/json" } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: "no-store",
  });
}

/**
 * What Google says about a purchase. "unknown" when there's no such purchase of Premium, and "gone" when it
 * ended so long ago that Google dropped it. Throws when Google can't be asked, which says nothing about the purchase.
 */
export async function fetchPurchase(token: string): Promise<Purchase | "unknown" | "gone"> {
  const response = await call(`subscriptionsv2/tokens/${encodeURIComponent(token)}`);
  if (response.status === 410) return "gone";
  if (response.status === 400 || response.status === 404) return "unknown";
  if (!response.ok) throw new Error(`Google Play couldn't look up a purchase (${response.status})`);
  return readPurchase(await response.json(), settings().productId) ?? "unknown";
}

/** Tells Google the purchase arrived. Without it, Google refunds it after three days. */
export async function acknowledgePurchase(token: string, productId: string) {
  const response = await call(`subscriptions/${encodeURIComponent(productId)}/tokens/${encodeURIComponent(token)}:acknowledge`, {});
  if (!response.ok) throw new Error(`Google Play couldn't acknowledge a purchase (${response.status})`);
}

/** Stops a subscription for good: no more payments, and it can't be turned on again in Google Play. */
export async function stopRenewal(token: string) {
  const response = await call(`subscriptionsv2/tokens/${encodeURIComponent(token)}:cancel`, {
    cancellationContext: { cancellationType: "DEVELOPER_REQUESTED_STOP_PAYMENTS" },
  });
  if (!response.ok) throw new Error(`Google Play couldn't cancel a subscription (${response.status})`);
}
