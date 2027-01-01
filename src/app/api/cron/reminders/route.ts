import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { sendCheckInReminders } from "@/lib/check-in-reminders";
import { reportError } from "@/lib/errors";
import { refreshFlightsSoon } from "@/lib/flight-refresh";
import { sendDailySummaries } from "@/lib/notice-summary";
import { sendPassportReminders } from "@/lib/passport-reminders";
import { deleteOldRecords } from "@/lib/record-cleanup";
import { refreshPurchases } from "@/lib/play-purchases";
import { sendDueTaskReminders } from "@/lib/task-reminders";
import { refreshAllForecasts } from "@/lib/weather-refresh";

export const dynamic = "force-dynamic";

/** Whether the request carries `Authorization: Bearer <CRON_SECRET>`. Without a secret set, nothing gets in. */
function authorized(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/** Sends due to-do, flight check-in and passport reminders and evening summaries, and keeps forecasts and close flights fresh. Called every 15 minutes by a cron job on the server (see deploy/README.md). */
export async function POST(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  // Each on its own: a problem with one mustn't hold back the other.
  const failed = (error: unknown) => {
    reportError("reminders", error);
    return null;
  };
  const tasks = await sendDueTaskReminders().catch(failed);
  const checkIns = await sendCheckInReminders().catch(failed);
  await sendPassportReminders().catch((error) => reportError("reminders", error, "Could not send passport reminders"));
  // Before the summaries: an airline's change goes out on its own.
  await refreshFlightsSoon().catch((error) => reportError("flight-refresh", error));
  await sendDailySummaries().catch((error) => reportError("reminders", error, "Could not send evening summaries"));
  await refreshPurchases().catch((error) => reportError("play", error, "Could not look up purchases"));
  await deleteOldRecords().catch((error) => reportError("cleanup", error, "Could not delete old records"));
  await refreshAllForecasts().catch((error) => reportError("weather", error, "Could not refresh forecasts"));
  if (!tasks || checkIns === null) return NextResponse.json({ ok: false }, { status: 500 });
  return NextResponse.json({ ok: true, ...tasks, checkIns });
}
