import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { tripSearchEntries } from "@/lib/trip-search";

export const dynamic = "force-dynamic";

/** What the trip's search box looks through. The browser filters it, so results show with every letter typed. */
export async function GET(_request: Request, context: RouteContext<"/api/trips/[tripId]/search">) {
  const { tripId } = await context.params;
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const member = await prisma.tripMember.findFirst({
    where: { tripId, userId: session.user.id, status: "ACCEPTED" },
    select: { trip: { select: { id: true, baseCurrency: true } } },
  });
  if (!member) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ entries: await tripSearchEntries(member.trip, session.user.id) }, { headers: { "Cache-Control": "private, no-store" } });
}
