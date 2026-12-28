import { NextResponse, type NextRequest } from "next/server";
import { isAppSection } from "@/lib/app-sections";
import { recordEvent } from "@/lib/events";
import { takeRateLimit } from "@/lib/rate-limit";
import { currentUser } from "@/lib/trip-access";

/** Counts a signed-in person opening a part of the app, once a day for each part. */
export async function POST(request: NextRequest) {
  const user = await currentUser();
  if (!user) return new NextResponse(null, { status: 401 });
  const body = (await request.json().catch(() => null)) as { section?: unknown } | null;
  const section = body?.section;
  if (!isAppSection(section)) return new NextResponse(null, { status: 400 });
  const today = new Date().toISOString().slice(0, 10);
  if (takeRateLimit(`visit:${user.id}:${section}:${today}`, 1, 24 * 60 * 60 * 1000).ok) {
    recordEvent("sectionOpened", { userId: user.id }, { section });
  }
  return new NextResponse(null, { status: 204 });
}
