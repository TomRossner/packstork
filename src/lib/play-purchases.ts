import { reportError } from "@/lib/errors";
import { purchaseCounts, type Purchase } from "@/lib/play-billing";
import { acknowledgePurchase, fetchPurchase, playSettings, stopRenewal } from "@/lib/play-store";
import { prisma } from "@/lib/prisma";

/*
 * Premium bought through Google Play. The app's word is never enough: each purchase is looked up with Google,
 * and what Google says is saved. It's looked up again when Google sends news (src/app/api/play/notices), and
 * by the 15-minute job, so a lost message is caught within a day, or within the hour around a renewal.
 */

const HOUR_MS = 60 * 60 * 1000;
/** Purchases one run of the job looks up. */
const AT_ONCE = 50;

/** The columns a purchase fills. */
const rowOf = ({ productId, state, startedAt, expiresAt, autoRenews, test }: Purchase) => ({ productId, state, startedAt, expiresAt, autoRenews, test });

/** Saves what Google says about a purchase that's already here, and acknowledges it when that's still to do. */
async function save(token: string, purchase: Purchase) {
  const { replaces, acknowledged } = purchase;
  await prisma.playPurchase.updateMany({ where: { token }, data: { ...rowOf(purchase), acknowledged, checkedAt: new Date() } });
  // Bought again or changed: the earlier purchase ends where this one begins.
  if (replaces) await prisma.playPurchase.updateMany({ where: { token: replaces }, data: { state: "ended", autoRenews: false } });
  if (acknowledged || !purchaseCounts(purchase)) return;
  try {
    await acknowledgePurchase(token, purchase.productId);
    await prisma.playPurchase.updateMany({ where: { token }, data: { acknowledged: true } });
  } catch (error) {
    // The job tries again. Google allows three days.
    reportError("play", error, "Could not acknowledge a purchase");
  }
}

/** Gives a purchase to whoever made it. "other" when it already belongs to another account. */
export async function claimPurchase(userId: string, token: string): Promise<"on" | "pending" | "ended" | "other" | "unknown"> {
  const purchase = await fetchPurchase(token);
  if (purchase === "unknown" || purchase === "gone") return "unknown";
  if (purchase.state === "ended") return "ended";
  // The first account to send a purchase keeps it, also when two send it at once.
  await prisma.playPurchase.createMany({ data: [{ token, userId, ...rowOf(purchase), acknowledged: false }], skipDuplicates: true });
  const owner = await prisma.playPurchase.findUnique({ where: { token }, select: { userId: true } });
  if (owner?.userId !== userId) return "other";
  await save(token, purchase);
  if (purchaseCounts(purchase)) return "on";
  return purchase.state === "pending" ? "pending" : "ended";
}

/** Looks a purchase up again. One that isn't here yet is left alone: the app sends it with the account it's for. */
export async function refreshPurchase(token: string) {
  const known = await prisma.playPurchase.findUnique({ where: { token }, select: { userId: true } });
  if (!known?.userId) return;
  const purchase = await fetchPurchase(token);
  if (purchase === "gone") {
    await prisma.playPurchase.updateMany({ where: { token }, data: { state: "ended", autoRenews: false, checkedAt: new Date() } });
  } else if (purchase === "unknown") {
    // It was there before, so this is more likely a wrong setting here. Nobody loses Premium over that.
    throw new Error("Google Play doesn't know a purchase it knew before");
  } else {
    await save(token, purchase);
  }
}

/** Stops the renewals of people who deleted their account, then drops the purchases. What fails stays for the next run. */
export async function stopDeletedAccounts() {
  if (!playSettings()) return;
  for (const { token } of await prisma.playPurchase.findMany({ where: { userId: null }, select: { token: true }, take: AT_ONCE })) {
    try {
      const purchase = await fetchPurchase(token);
      // A wrong setting here must not pass for a canceled subscription: someone would go on paying.
      if (purchase === "unknown") throw new Error("Google Play doesn't know a deleted account's purchase");
      if (purchase !== "gone" && purchase.state !== "ended" && purchase.state !== "canceled") await stopRenewal(token);
      await prisma.playPurchase.deleteMany({ where: { token, userId: null } });
    } catch (error) {
      reportError("play", error, "Could not stop a deleted account's subscription");
    }
  }
}

/** Looks up the purchases that are due for it. Called by the 15-minute job. */
export async function refreshPurchases(now = Date.now()) {
  if (!playSettings()) return;
  await stopDeletedAccounts();
  const before = (ms: number) => ({ lt: new Date(now - ms) });
  const due = await prisma.playPurchase.findMany({
    where: {
      userId: { not: null },
      state: { not: "ended" },
      OR: [
        { acknowledged: false, state: { in: ["active", "grace", "canceled"] } },
        { expiresAt: before(0), checkedAt: before(HOUR_MS) },
        { checkedAt: before(24 * HOUR_MS) },
      ],
    },
    orderBy: { checkedAt: "asc" },
    take: AT_ONCE,
    select: { token: true },
  });
  for (const { token } of due) {
    await refreshPurchase(token).catch((error) => reportError("play", error, "Could not look up a purchase again"));
  }
}
