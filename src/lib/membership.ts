import { purchaseCounts, type PlayState } from "@/lib/play-billing";
import { premiumIsOn } from "@/lib/premium";
import { prisma } from "@/lib/prisma";

export type Membership = {
  premium: boolean;
  /** When it ends, or renews when `renews`. Null for one without an end, and without Premium. */
  until: Date | null;
  renews: boolean;
  /** The state of their latest Google Play subscription, while it hasn't ended. */
  play: PlayState | null;
};

/** Whether someone has Premium: given to them, or bought. */
export async function membershipOf(userId: string): Promise<Membership> {
  const [given, purchases] = await Promise.all([
    prisma.premium.findUnique({ where: { userId } }),
    prisma.playPurchase.findMany({ where: { userId, state: { not: "ended" } }, orderBy: { expiresAt: "desc" } }),
  ]);
  const bought = purchases.find((purchase) => purchaseCounts(purchase));
  const play = ((bought ?? purchases[0])?.state ?? null) as PlayState | null;
  if (bought) return { premium: true, until: bought.expiresAt, renews: bought.autoRenews, play };
  if (premiumIsOn(given)) return { premium: true, until: given!.endsAt, renews: false, play };
  return { premium: false, until: null, renews: false, play };
}
