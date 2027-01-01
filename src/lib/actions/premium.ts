"use server";

import { revalidatePath } from "next/cache";
import { monthOf, testSwitchOn } from "@/lib/premium";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/trip-access";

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
