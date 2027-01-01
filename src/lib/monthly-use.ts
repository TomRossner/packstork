import { INTL_LOCALES, type Locale } from "@/i18n/config";
import { MONTHLY_LIMITS, monthOf, nextReset, premiumIsOn, USE_KINDS, type UseKind } from "@/lib/premium";
import { prisma } from "@/lib/prisma";

/** Whether someone has Premium, and what they've used of this month's allowances. */
export async function monthlyUse(userId: string) {
  const [premium, rows] = await Promise.all([
    prisma.premium.findUnique({ where: { userId } }),
    prisma.monthlyUse.findMany({ where: { userId, period: monthOf(Date.now()) } }),
  ]);
  const on = premiumIsOn(premium);
  const limits = MONTHLY_LIMITS[on ? "premium" : "free"];
  return {
    premium: on,
    endsAt: on ? premium!.endsAt : null,
    uses: USE_KINDS.map((kind) => {
      const used = rows.find((row) => row.kind === kind)?.count ?? 0;
      return { kind, used, limit: limits[kind], left: Math.max(0, limits[kind] - used) };
    }),
  };
}

/** Takes from someone's month, in one step so two at once can't both take the last. Takes nothing when too little is left. */
export async function takeUse(userId: string, kind: UseKind, amount = 1): Promise<{ ok: true } | { ok: false; left: number }> {
  const { uses } = await monthlyUse(userId);
  const { limit, left } = uses.find((use) => use.kind === kind)!;
  if (amount > left) return { ok: false, left };
  const taken = await prisma.$executeRaw`
    INSERT INTO "MonthlyUse" ("userId", "kind", "period", "count") VALUES (${userId}, ${kind}, ${monthOf(Date.now())}, ${amount})
    ON CONFLICT ("userId", "kind", "period") DO UPDATE SET "count" = "MonthlyUse"."count" + EXCLUDED."count"
    WHERE "MonthlyUse"."count" + EXCLUDED."count" <= ${limit}`;
  return taken > 0 ? { ok: true } : { ok: false, left: 0 };
}

/** Returns what a failed run took, to the month it was taken from. */
export async function giveBack(userId: string, kind: UseKind, amount: number, takenAt: number) {
  if (amount <= 0) return;
  await prisma.$executeRaw`
    UPDATE "MonthlyUse" SET "count" = GREATEST(0, "count" - ${amount})
    WHERE "userId" = ${userId} AND "kind" = ${kind} AND "period" = ${monthOf(takenAt)}`;
}

/** The day the month's allowances start again, "1 February". */
export const resetText = (locale: Locale) =>
  nextReset().toLocaleDateString(INTL_LOCALES[locale], { day: "numeric", month: "long", timeZone: "UTC" });
