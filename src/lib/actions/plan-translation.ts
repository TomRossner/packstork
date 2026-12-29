"use server";

import { after } from "next/server";
import type { Prisma } from "@/generated/prisma/client";
import { getLocale } from "@/i18n/server";
import { claimTranslation } from "@/lib/plan-translations";
import { VOTE_TOKEN } from "@/lib/plan-votes";
import { takeRateLimit } from "@/lib/rate-limit";
import { clientAddress } from "@/lib/request-address";
import { requireUser } from "@/lib/trip-access";

async function start(where: Prisma.TripPlanWhereInput) {
  if (!takeRateLimit(`translate:${await clientAddress()}`, 20, 10 * 60 * 1000).ok) return { ok: false };
  const work = await claimTranslation(where, await getLocale());
  if (work) after(work);
  return { ok: work !== false };
}

/** Starts translating a shared plan into the reader's language, for anyone with its voting link. */
export async function translateSharedPlan(token: string) {
  if (typeof token !== "string" || !VOTE_TOKEN.test(token)) return { ok: false };
  return start({ shareToken: token });
}

/** The same, on the plan's own page. */
export async function translateOwnPlan(planId: string) {
  const user = await requireUser();
  if (typeof planId !== "string") return { ok: false };
  return start({ id: planId, ownerId: user.id });
}
