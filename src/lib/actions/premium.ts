"use server";

import { revalidatePath } from "next/cache";
import { getT } from "@/i18n/server";
import { recordEvent } from "@/lib/events";
import { reportError } from "@/lib/errors";
import { claimPurchase } from "@/lib/play-purchases";
import { playSettings } from "@/lib/play-store";
import { monthOf, testSwitchOn } from "@/lib/premium";
import { prisma } from "@/lib/prisma";
import { takeRateLimit } from "@/lib/rate-limit";
import { requireUser } from "@/lib/trip-access";

/** Turns Premium on for a purchase made in the Android app, once Google confirms it. Also for one found on the phone later. */
export async function confirmPlayPurchase(token: string): Promise<{ error?: string; message?: string }> {
  const user = await requireUser();
  const t = await getT("premium");
  if (!playSettings() || typeof token !== "string" || token.length < 10 || token.length > 2000) return { error: t("buy.failed") };
  if (!takeRateLimit(`play:${user.id}`, 30, 60 * 60 * 1000).ok) return { error: t("buy.unconfirmed") };
  let result: Awaited<ReturnType<typeof claimPurchase>>;
  try {
    result = await claimPurchase(user.id, token);
  } catch (error) {
    reportError("play", error, "Could not confirm a purchase");
    return { error: t("buy.unconfirmed") };
  }
  if (result === "other") return { error: t("buy.otherAccount") };
  if (result === "pending") return { message: t("member.pending") };
  if (result !== "on") return { error: t("buy.failed") };
  recordEvent("premiumStarted", { userId: user.id }, {});
  revalidatePath("/", "layout");
  return {};
}

// For trying Premium on a trial copy. In English only, like the dashboard, since travelers never see it.
const OFF = { error: "The test switch is off on this site." };

/** Turns Premium on or off for whoever asks. Only where PREMIUM_TEST_SWITCH is on. */
export async function setTestPremium(on: boolean) {
  const user = await requireUser();
  if (!testSwitchOn()) return OFF;
  if (on) await prisma.premium.upsert({ where: { userId: user.id }, create: { userId: user.id, source: "test" }, update: {} });
  else await prisma.premium.deleteMany({ where: { userId: user.id, source: "test" } });
  revalidatePath("/", "layout");
  return {};
}

/** Clears what they've used this month, to try the limits again. Only where PREMIUM_TEST_SWITCH is on. */
export async function clearTestUse() {
  const user = await requireUser();
  if (!testSwitchOn()) return OFF;
  await prisma.monthlyUse.deleteMany({ where: { userId: user.id, period: monthOf(Date.now()) } });
  revalidatePath("/", "layout");
  return {};
}
