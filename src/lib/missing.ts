import { getT } from "@/i18n/server";
import { tripGaps } from "@/lib/assistant";
import { formatDateText } from "@/lib/dates";
import { GAP_SECTION, gapText } from "@/lib/gap-text";
import { passportProblem } from "@/lib/passport-expiry";
import { tripSnapshot } from "@/lib/plan-runs";
import { prisma } from "@/lib/prisma";

/** What the trip still needs, each with the page to fix it on: the same list as on Ask Storbert, plus the reader's own passport. */
export async function loadMissing(tripId: string, trip: { countries: string[]; endDate: Date }, userId: string) {
  const [t, tEntry, snapshot, passport, me] = await Promise.all([
    getT("assistant"),
    getT("entry"),
    tripSnapshot(tripId),
    prisma.personalDocument.findFirst({
      where: { userId, kind: "PASSPORT", expiresOn: { not: null } },
      orderBy: { expiresOn: "desc" },
      select: { expiresOn: true },
    }),
    prisma.user.findUnique({ where: { id: userId }, select: { country: true, passportCountries: true } }),
  ]);
  const base = `/trips/${tripId}`;
  const gaps = snapshot ? tripGaps(snapshot, new Date().toISOString().slice(0, 10)) : [];
  // A trip at home doesn't need a passport.
  const home = [me?.country, ...(me?.passportCountries ?? [])];
  const abroad = trip.countries.some((country) => !home.includes(country));
  const problem = passport?.expiresOn && abroad ? passportProblem(passport.expiresOn, trip.endDate) : null;
  return [
    ...(problem ? [{ text: tEntry(`expiry.${problem}`, { date: formatDateText(passport!.expiresOn!, t.locale) }), href: `${base}/documents` }] : []),
    ...gaps.map((gap) => ({ text: gapText(gap, t), href: `${base}/${GAP_SECTION[gap.kind]}` })),
  ];
}
