"use server";

import { revalidatePath } from "next/cache";
import { getT } from "@/i18n/server";
import { NOTICE_GROUPS } from "@/lib/notice-prefs";
import { prisma } from "@/lib/prisma";
import { requireTrip, requireUser } from "@/lib/trip-access";

/** Saves which news someone gets, and whether alerts come at once or in the evening. */
export async function saveNoticePrefs(_: unknown, formData: FormData) {
  const user = await requireUser();
  const t = await getT("noticePrefs");
  const wanted = new Set(formData.getAll("group").map(String));
  const dailySummary = formData.get("alerts") === "daily";
  await prisma.user.update({
    where: { id: user.id },
    data: { mutedNotices: NOTICE_GROUPS.filter((group) => !wanted.has(group)), dailySummary },
  });
  // What was waiting for the evening is in the bell already.
  if (!dailySummary) await prisma.notification.updateMany({ where: { userId: user.id, held: true }, data: { held: false } });
  revalidatePath("/profile");
  return { ok: true, message: t("saved") };
}

/** Mutes a trip for this person, or lets its news through again. */
export async function setTripMuted(tripId: string, muted: boolean) {
  const { membership } = await requireTrip(tripId);
  await prisma.tripMember.update({ where: { id: membership.id }, data: { muted } });
  revalidatePath("/profile");
  return { ok: true };
}
