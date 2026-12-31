import { NextResponse } from "next/server";
import { z } from "zod";
import { getT } from "@/i18n/server";
import { createExpense } from "@/lib/actions/expenses";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const Draft = z.object({
  id: z.uuid(),
  tripId: z.string().max(40),
  title: z.string().max(200),
  amount: z.string().max(20),
  currency: z.string().max(3),
  date: z.string().max(10),
  category: z.string().max(20),
  paidById: z.string().max(40),
  participantIds: z.array(z.string().max(40)).max(100),
  notes: z.string().max(1000),
});

/**
 * Adds one expense written down on the offline page, sent by the app once there is a connection again
 * (see offline-expenses.tsx). The device's id makes sending it twice harmless.
 */
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id || session.user.needsBirthDate) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const t = await getT("offlineExpenses");
  const parsed = Draft.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: t("errors.unreadable") }, { status: 422 });
  const { id, tripId, participantIds, ...fields } = parsed.data;

  const member = await prisma.tripMember.findFirst({ where: { tripId, userId: session.user.id, status: "ACCEPTED" }, select: { id: true } });
  if (!member) return NextResponse.json({ error: t("errors.notOnTrip") }, { status: 422 });
  const known = () => prisma.expense.findUnique({ where: { tripId_clientId: { tripId, clientId: id } }, select: { id: true } });
  if (await known()) return NextResponse.json({ ok: true });

  const form = new FormData();
  for (const [name, value] of Object.entries(fields)) form.set(name, value);
  form.set("splitType", "EQUAL");
  form.set("clientId", id);
  for (const person of participantIds) form.append("participant", person);
  try {
    const result = await createExpense(tripId, "ACTUAL", null, form);
    // 422 means this one can't be added as it is, so the app shows why instead of sending it again.
    if ("error" in result && result.error) return NextResponse.json({ error: result.error }, { status: 422 });
  } catch (error) {
    // Another tab sent the same one at the same moment.
    if (!(await known())) throw error;
  }
  return NextResponse.json({ ok: true });
}
