import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { moneyWorkbook } from "@/lib/money-export";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

/** The trip's expenses, totals, balances and budget as an Excel file. */
export async function GET(_request: Request, context: RouteContext<"/api/trips/[tripId]/export">) {
  const { tripId } = await context.params;
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const member = await prisma.tripMember.findFirst({ where: { tripId, userId: session.user.id, status: "ACCEPTED" }, select: { id: true } });
  if (!member) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { name, file } = await moneyWorkbook(tripId, session.user.id);
  return new NextResponse(new Uint8Array(file), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="expenses.xlsx"; filename*=UTF-8''${encodeURIComponent(`${name}.xlsx`)}`,
      "Cache-Control": "private, no-store",
    },
  });
}
