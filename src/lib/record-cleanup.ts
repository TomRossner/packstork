import { monthOf } from "@/lib/premium";
import { prisma } from "@/lib/prisma";
import { takeRateLimit } from "@/lib/rate-limit";

const DAY_MS = 24 * 60 * 60 * 1000;

/** How long records are kept, in days. The Privacy page names these, so change both together. */
const KEEP = { events: 365, reports: 365, errors: 90 };

/** Deletes old usage records, at most once a day. The cron job behind to-do reminders calls it. */
export async function deleteOldRecords(now = Date.now()) {
  if (!takeRateLimit("record-cleanup", 1, DAY_MS).ok) return;
  const before = (days: number) => ({ lt: new Date(now - days * DAY_MS) });
  await prisma.$transaction([
    prisma.appEvent.deleteMany({ where: { createdAt: before(KEEP.events) } }),
    prisma.problemReport.deleteMany({ where: { createdAt: before(KEEP.reports) } }),
    prisma.aiRead.deleteMany({ where: { createdAt: before(KEEP.events) } }),
    prisma.playPurchase.deleteMany({ where: { state: "ended", expiresAt: before(KEEP.events) } }),
    prisma.monthlyUse.deleteMany({ where: { period: { lt: monthOf(now - KEEP.events * DAY_MS) } } }),
    prisma.appError.deleteMany({ where: { lastSeenAt: before(KEEP.errors) } }),
  ]);
}
