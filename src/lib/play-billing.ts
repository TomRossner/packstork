/*
 * What Google Play says about a subscription, in the app's own terms. No network or database here:
 * src/lib/play-store.ts asks Google, and src/lib/play-purchases.ts saves the answer.
 */

/** "grace": a payment failed and Google is trying again, with access kept. "hold": it still failed, so access stops. */
export type PlayState = "pending" | "active" | "grace" | "hold" | "paused" | "canceled" | "ended";

/** Google's names for them. Canceled means it won't renew: the time already paid for still counts. */
const STATES: Record<string, PlayState> = {
  SUBSCRIPTION_STATE_PENDING: "pending",
  SUBSCRIPTION_STATE_ACTIVE: "active",
  SUBSCRIPTION_STATE_IN_GRACE_PERIOD: "grace",
  SUBSCRIPTION_STATE_ON_HOLD: "hold",
  SUBSCRIPTION_STATE_PAUSED: "paused",
  SUBSCRIPTION_STATE_CANCELED: "canceled",
  SUBSCRIPTION_STATE_EXPIRED: "ended",
  SUBSCRIPTION_STATE_PENDING_PURCHASE_CANCELED: "ended",
};

/** The parts of Google's SubscriptionPurchaseV2 that matter here. */
export type GooglePurchase = {
  subscriptionState?: string;
  startTime?: string;
  acknowledgementState?: string;
  linkedPurchaseToken?: string;
  testPurchase?: object;
  lineItems?: { productId?: string; expiryTime?: string; autoRenewingPlan?: { autoRenewEnabled?: boolean } }[];
};

export type Purchase = {
  productId: string;
  state: PlayState;
  startedAt: Date;
  expiresAt: Date;
  autoRenews: boolean;
  acknowledged: boolean;
  test: boolean;
  /** The purchase this one takes over from. */
  replaces: string | null;
};

/** Null when it isn't a purchase of `productId`, or is in a state this app doesn't know. */
export function readPurchase(google: GooglePurchase, productId: string): Purchase | null {
  const item = google.lineItems?.find((one) => one.productId === productId);
  const state = STATES[google.subscriptionState ?? ""];
  if (!item || !state) return null;
  return {
    productId,
    state,
    startedAt: google.startTime ? new Date(google.startTime) : new Date(),
    // One that's still waiting for its payment has no end yet.
    expiresAt: new Date(item.expiryTime ?? 0),
    autoRenews: item.autoRenewingPlan?.autoRenewEnabled ?? false,
    acknowledged: google.acknowledgementState === "ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED",
    test: Boolean(google.testPurchase),
    replaces: google.linkedPurchaseToken ?? null,
  };
}

/** How long one that renews still counts past its end, while the news of its renewal is on its way. */
const RENEWAL_LEEWAY_MS = 6 * 60 * 60 * 1000;

/** Whether a purchase gives Premium now. */
export function purchaseCounts({ state, expiresAt, autoRenews }: { state: string; expiresAt: Date; autoRenews: boolean }, now = Date.now()) {
  if (state === "canceled") return expiresAt.getTime() > now;
  if (state !== "active" && state !== "grace") return false;
  return expiresAt.getTime() + (autoRenews ? RENEWAL_LEEWAY_MS : 0) > now;
}

/** The purchase a message from Google Play is about, or null for other messages. `data` is the base64 text Pub/Sub sends. */
export function noticeToken(data: string, packageName: string): string | null {
  try {
    const notice = JSON.parse(Buffer.from(data, "base64").toString("utf8"));
    if (notice?.packageName !== packageName) return null;
    const token = notice.subscriptionNotification?.purchaseToken ?? notice.voidedPurchaseNotification?.purchaseToken;
    return typeof token === "string" ? token : null;
  } catch {
    return null;
  }
}
