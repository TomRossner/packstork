import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { ChecklistFill } from "@/components/icons/filled";
import { HomeCard } from "@/components/home-card";
import { getT } from "@/i18n/server";
import { tripGaps } from "@/lib/assistant";
import { formatDateText } from "@/lib/dates";
import { GAP_SECTION, gapText } from "@/lib/gap-text";
import { passportProblem } from "@/lib/passport-expiry";
import { tripSnapshot } from "@/lib/plan-runs";
import { plannerConfigured } from "@/lib/planner-agent";
import { prisma } from "@/lib/prisma";

/** What the trip still needs, on its home page: the same list as on Ask Storbert, plus the reader's own passport. */
export async function MissingCard({ tripId, trip, userId }: { tripId: string; trip: { countries: string[]; endDate: Date }; userId: string }) {
  const [t, tEntry, tNav, snapshot, passport, me] = await Promise.all([
    getT("assistant"),
    getT("entry"),
    getT("nav"),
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
  const rows = [
    ...(problem ? [{ text: tEntry(`expiry.${problem}`, { date: formatDateText(passport!.expiresOn!, t.locale) }), href: `${base}/documents` }] : []),
    ...gaps.map((gap) => ({ text: gapText(gap, t), href: `${base}/${GAP_SECTION[gap.kind]}` })),
  ];
  if (rows.length === 0) return null;
  return (
    <HomeCard
      icon={<ChecklistFill />}
      tone="tone-amber"
      title={t("missing.title")}
      href={plannerConfigured() ? `${base}/assistant` : undefined}
      linkLabel={tNav("assistant")}
      className="lg:col-span-6"
    >
      <ul className="grid gap-2 lg:grid-cols-2">
        {rows.map((row) => (
          <li key={row.text} className="min-w-0">
            <Link
              href={row.href}
              className="flex h-full items-center justify-between gap-3 rounded-2xl bg-surface px-4 py-3 text-sm outline-none transition-colors hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span className="min-w-0 [overflow-wrap:anywhere]">{row.text}</span>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </HomeCard>
  );
}
