import { AssistantRequestCard } from "@/components/assistant-request";
import { PageHeader } from "@/components/page-header";
import { StorbertIcon } from "@/components/storbert";
import { StorbertSays } from "@/components/storbert-says";
import { AskAssistantForm, AssistantPoller, PrefillButton } from "@/components/trip-assistant";
import { getT } from "@/i18n/server";
import type { Translator } from "@/i18n/translate";
import { tripGaps, type TripGap } from "@/lib/assistant";
import { formatDateLong, formatDateRange, parseDate } from "@/lib/dates";
import { tripSnapshot } from "@/lib/plan-runs";
import { plannerConfigured } from "@/lib/planner-agent";
import { runIsStale } from "@/lib/planner";
import { prisma } from "@/lib/prisma";
import { requireTrip } from "@/lib/trip-access";
import type { Locale } from "@/i18n/config";

/** Ask Storbert: what's missing, a question about the whole trip, and every section's questions and answers. */
export default async function AssistantPage({ params }: { params: Promise<{ tripId: string }> }) {
  const { tripId } = await params;
  await requireTrip(tripId);
  const t = await getT("assistant");
  const tStorbert = await getT("storbert");
  const tNav = await getT("nav");
  const locale = t.locale;
  const [snapshot, requests] = await Promise.all([
    tripSnapshot(tripId),
    prisma.assistantRequest.findMany({
      where: { tripId },
      orderBy: { createdAt: "desc" },
      take: 20,
      include: { run: { select: { progress: true, startedAt: true } }, user: { select: { name: true } } },
    }),
  ]);
  const today = new Date().toISOString().slice(0, 10);
  const gaps = snapshot ? tripGaps(snapshot, today) : [];
  const configured = plannerConfigured();
  const running = requests.some((request) => request.status === "RUNNING" && !runIsStale(request.run?.startedAt ?? request.createdAt));

  return (
    <div className="grid gap-6">
      {running ? <AssistantPoller /> : null}
      <PageHeader title={t("title")} description={t("description")} />
      <StorbertSays lines={[tStorbert("ask.hello"), tStorbert("ask.detail"), tStorbert("ask.change"), tStorbert("ask.check")]} />

      <section aria-labelledby="missing-title" className="rounded-xl border bg-card p-4 shadow-xs">
        <h2 id="missing-title" className="mb-3 text-sm font-semibold">
          {t("missing.title")}
        </h2>
        {gaps.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("missing.none")}</p>
        ) : (
          <div className="grid gap-3">
            <ul className="grid gap-1.5 text-sm">
              {gaps.map((gap, index) => (
                <li key={index} className="flex gap-2">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-amber-500" aria-hidden />
                  <span>{gapText(gap, t, locale)}</span>
                </li>
              ))}
            </ul>
            {configured ? (
              <div>
                <PrefillButton text={t("missing.askText")}>
                  <StorbertIcon className="size-5" />
                  {t("missing.ask")}
                </PrefillButton>
              </div>
            ) : null}
          </div>
        )}
      </section>

      <section className="rounded-xl border bg-card p-4 shadow-xs">
        {configured ? null : <p className="mb-3 text-sm text-muted-foreground">{t("ask.notConfigured")}</p>}
        <AskAssistantForm tripId={tripId} disabled={!configured} examples={[t("ask.example1"), t("ask.example2"), t("ask.example3"), t("ask.example4")]} />
      </section>

      {requests.length > 0 ? (
        <section aria-labelledby="requests-title" className="grid gap-3">
          <h2 id="requests-title" className="text-sm font-semibold">
            {t("requests.title")}
          </h2>
          {requests.map((request) => (
            <AssistantRequestCard key={request.id} request={request} t={t} tNav={tNav} />
          ))}
        </section>
      ) : null}
    </div>
  );
}

function gapText(gap: TripGap, t: Translator<"assistant">, locale: Locale) {
  const day = (value: string) => formatDateLong(parseDate(value)!, locale);
  switch (gap.kind) {
    case "nights": {
      // The nights run up to the morning of `to`, so the last night is the day before.
      const last = new Date(parseDate(gap.to)!.getTime() - 86_400_000);
      return t("missing.nights", { range: formatDateRange(parseDate(gap.from)!, last, locale) });
    }
    case "fromAirport":
      return t("missing.fromAirport", { airport: gap.airport, flight: gap.flight, date: day(gap.date) });
    case "toAirport":
      return t("missing.toAirport", { airport: gap.airport, flight: gap.flight, date: day(gap.date) });
    case "unbooked":
      return t("missing.unbooked", { count: gap.count, days: gap.days });
    case "insurance":
      return t("missing.insurance");
  }
}

