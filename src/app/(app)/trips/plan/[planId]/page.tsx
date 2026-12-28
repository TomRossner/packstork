import { ArrowLeft, ArrowRight, BedDouble, Check, Info, CalendarSearch, Car, ExternalLink, Plane, PlaneLanding, PlaneTakeoff, Sparkles, Ticket, TrainFront, Bus } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { Storbert, type StorbertMood } from "@/components/storbert";
import { StorbertSays } from "@/components/storbert-says";
import { CreateTripFromPlanButton, PlanPoller, RetryPlanButton } from "@/components/plan-actions";
import { Approx, PlanCarousel } from "@/components/plan-carousel";
import { PlanProgressSteps } from "@/components/plan-progress";
import { webSearchConfigured } from "@/lib/planner-agent";
import { Button } from "@/components/ui/button";
import { getT } from "@/i18n/server";
import type { Translator } from "@/i18n/translate";
import { formatDateLong, formatDateRange } from "@/lib/dates";
import { convertToBase } from "@/lib/fx";
import { bookingSearchUrl, legDirections, isKnownHost, lineShares, lineTotal, mainPlace, nightsBetween, PlanOption, runIsStale, travelerCount, TripBrief, type Group, type LineCategory, type PlanLine, type PlanProgress } from "@/lib/planner";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/trip-access";
import { airlineHost } from "@/lib/airline-sites";
import { cn, formatMoney } from "@/lib/utils";

const ICONS: Record<LineCategory, React.ComponentType<{ className?: string }>> = {
  flight: Plane,
  stay: BedDouble,
  car: Car,
  transfer: Bus,
  train: TrainFront,
  extra: Ticket,
  other: Sparkles,
};

/** Each kind of line in the colour it has on the trip's schedule: flights sky, stays violet, transfers amber. */
const TONES: Record<LineCategory, string> = {
  flight: "tone-sky",
  stay: "tone-violet",
  transfer: "tone-amber",
  car: "tone-orange",
  train: "tone-cyan",
  extra: "tone-emerald",
  other: "tone-slate",
};

/** The site a link goes to, for its icon: "booking.com" from "https://www.booking.com/hotel/…". */
function siteHost(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

/** How Storbert looks at each stage of the planning. What he says is `storbert.work.<stage>`. */
const STORBERT_AT_WORK: Record<PlanProgress["stage"], StorbertMood> = { thinking: "thinking", searching: "searching", writing: "found", fixing: "thinking" };

const day = (iso: string) => new Date(`${iso.slice(0, 10)}T00:00:00Z`);

/** Prices in the brief's currency: what one unit of each currency in the plans is worth in it, or null without a rate. */
type Rates = { to: string; of: Record<string, number | null> };

async function ratesFor(options: PlanOption[], to: string): Promise<Rates> {
  const currencies = [...new Set(options.flatMap((option) => option.lines.flatMap((line) => (line.price ? [line.price.currency] : []))))];
  const found = await Promise.all(currencies.map(async (from) => [from, await convertToBase(1, from, to)] as const));
  return { to, of: Object.fromEntries(found.map(([from, result]) => [from, "rate" in result ? result.rate : null])) };
}

/** A price to read at a glance: whole when it isn't exact, except small ones, where the cents are much of it. */
function roughMoney(amount: number, currency: string, locale: Translator<"planner">["locale"]) {
  if (amount > 0 && amount < 10) return formatMoney(amount, currency, locale);
  return new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);
}

/** The option's total in the brief's currency, what it comes to for an adult and each child, and whether some lines had no price or couldn't convert. */
function optionTotal(option: PlanOption, brief: TripBrief, rates: Rates) {
  let total = 0;
  const shares = { adult: 0, children: brief.childAges.map(() => 0) };
  let partial = false;
  let priced = 0;
  // An estimate or an exchange rate in it makes the total approximate too.
  let estimated = false;
  for (const line of option.lines) {
    const amount = lineTotal(line, brief);
    const share = lineShares(line, brief);
    if (amount == null || !share || !line.price) {
      if (!line.priceIncluded) partial = true;
      continue;
    }
    const rate = rates.of[line.price.currency];
    if (rate != null) {
      total += amount * rate;
      shares.adult += share.adult * rate;
      share.children.forEach((child, index) => (shares.children[index] += child * rate));
      priced += 1;
      if (line.price.kind !== "found" || line.price.currency !== rates.to) estimated = true;
    } else partial = true;
  }
  return { total, shares, partial, priced, estimated };
}

export default async function PlanPage({ params }: { params: Promise<{ planId: string }> }) {
  const { planId } = await params;
  const t = await getT("planner");
  const tStorbert = await getT("storbert");
  const user = await requireUser();
  const plan = await prisma.tripPlan.findFirst({
    where: { id: planId, ownerId: user.id },
    include: { runs: { orderBy: { createdAt: "desc" }, take: 1 } },
  });
  if (!plan) notFound();
  const brief = TripBrief.safeParse(plan.brief);
  if (!brief.success) notFound();
  const run = plan.runs[0];
  // A run that never finished (the server restarted mid-run) counts as failed after a few minutes.
  const stale = Boolean(run && run.ms === 0 && runIsStale(run.startedAt));
  const running = Boolean(run && run.ms === 0 && !stale);
  const progress = (run?.progress as PlanProgress | null) ?? null;
  const failed = !running && Boolean(run?.error || stale);
  const options = (Array.isArray(plan.options) ? plan.options : [])
    .map((option) => PlanOption.safeParse(option))
    .flatMap((parsed) => (parsed.success ? [parsed.data] : []));
  const rates = await ratesFor(options, brief.data.budget.currency);
  const totals = options.map((option) => optionTotal(option, brief.data, rates));
  const travelers = travelerCount(brief.data);
  const currency = brief.data.budget.currency;
  const placeOf = (option: PlanOption) => mainPlace(option).split(",")[0];
  // Plans for a region, or for no place at all, are each somewhere else, so the place names the plan.
  const namedByPlace = (option: PlanOption) => {
    const together = options.filter((other) => other.forPlace === option.forPlace);
    return together.length > 1 && new Set(together.map(placeOf)).size === together.length;
  };

  return (
    <div className="mx-auto grid w-full max-w-3xl gap-6">
      <PageHeader
        title={t("plan.title")}
        description={t("plan.summary", { travelers: String(travelers), origin: brief.data.origin })}
        actions={
          <Button variant="ghost" size="sm" nativeButton={false} render={<Link href={`/trips/plan?from=${plan.id}`} />}>
            <ArrowLeft className="rtl:rotate-180" />
            {t("plan.back")}
          </Button>
        }
      />

      {running ? (
        <div role="status" className="grid justify-items-center gap-3 rounded-3xl bg-card p-8 text-center shadow-soft ring-1 ring-foreground/[0.05]">
          <PlanPoller />
          <Storbert face mood={STORBERT_AT_WORK[progress?.stage ?? "thinking"]} className="size-28 shadow-soft" />
          <p className="font-heading text-lg font-semibold">{t("plan.planning")}</p>
          <p className="text-pretty">{tStorbert(`work.${progress?.stage ?? "thinking"}`)}</p>
          <p className="max-w-md text-sm text-muted-foreground">{t("plan.planningHint")}</p>
          <PlanProgressSteps
            progress={progress}
            brief={brief.data}
            searchOn={webSearchConfigured()}
            t={t}
          />
        </div>
      ) : null}

      {failed ? (
        <div className="flex items-center gap-4 rounded-2xl bg-secondary/60 p-4 text-sm">
          <Storbert face mood="lost" className="size-16" />
          <div className="grid gap-3">
            <p>{t("plan.failed")}</p>
            {plan.tripId ? null : <RetryPlanButton planId={plan.id} />}
          </div>
        </div>
      ) : null}

      {!running && !failed && options.length > 1 && !plan.tripId ? <StorbertSays mood="found" settle lines={[tStorbert("found")]} /> : null}

      {!running && options.length === 0 ? <p className="text-muted-foreground">{t("plan.empty")}</p> : null}

      {plan.tripId ? (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-secondary/60 p-4 text-sm">
          <span>{t("plan.used")}</span>
          <Button size="sm" nativeButton={false} render={<Link href={`/trips/${plan.tripId}`} />}>
            {t("plan.openTrip")}
          </Button>
        </div>
      ) : null}

      {!running && options.length > 0 ? (
        <PlanCarousel
          labels={options.map((option, index) => ({
            tier: namedByPlace(option) ? placeOf(option) : t(`plan.tiers.${option.tier}`),
            title: option.title,
            total: totals[index].priced > 0 ? roughMoney(totals[index].total, currency, t.locale) : null,
            place: brief.data.places.length === 0 ? undefined : (option.forPlace ?? mainPlace(option)),
            approx: totals[index].estimated,
          }))}
          slides={options.map((option, index) => {
            const { total, shares, partial, priced, estimated } = totals[index];
            const money = (amount: number) => (estimated ? roughMoney : formatMoney)(amount, currency, t.locale);
            const nights = nightsBetween(option.startDate, option.endDate);
            return (
              <section key={index} aria-labelledby={`option-${index}`} className="grid gap-4 rounded-3xl bg-card p-5 shadow-soft ring-1 ring-foreground/[0.05] sm:p-6">
                <header className="grid gap-3 sm:flex sm:items-start sm:justify-between sm:gap-6">
                  <div className="grid min-w-0 gap-1">
                    <span className="text-xs font-semibold tracking-wide text-primary uppercase">{t(`plan.tiers.${option.tier}`)}</span>
                    <h2 id={`option-${index}`} className="font-heading text-xl font-semibold">
                      <bdi>{option.title}</bdi>
                    </h2>
                    <p className="text-sm text-muted-foreground">{option.pitch}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatDateRange(day(option.startDate), day(option.endDate), t.locale)} · {t("plan.nights", { count: String(nights) })}
                    </p>
                  </div>
                  <div className="grid justify-items-start sm:max-w-56 sm:shrink-0 sm:justify-items-end sm:text-end">
                    {priced > 0 ? (
                      <>
                        <span className="font-heading text-2xl font-semibold tabular-nums">
                          <Approx show={estimated} />
                          {money(total)}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          <Approx show={estimated} />
                          {t(shares.children.length > 0 ? "plan.perAdult" : "plan.perPerson", { amount: money(shares.adult) })}
                        </span>
                        <ChildShares amounts={shares.children} ages={brief.data.childAges} money={money} t={t} className="text-sm text-muted-foreground" />
                        {partial ? <span className="text-xs text-muted-foreground">{t("plan.partial")}</span> : null}
                      </>
                    ) : (
                      <span className="text-sm text-muted-foreground">{t("plan.noPrice")}</span>
                    )}
                  </div>
                </header>
                <ul className="grid gap-2">
                  {planBlocks(option).map((block, blockIndex) =>
                    block.kind === "legs" ? (
                      <LegsCard key={blockIndex} category={block.category} legs={block.legs} group={brief.data} rates={rates} t={t} />
                    ) : (
                      <PlanLineRow key={blockIndex} line={block.line} group={brief.data} rates={rates} t={t} />
                    ),
                  )}
                </ul>
                {option.notCovered?.length ? (
                  <div className="grid gap-1.5 rounded-2xl bg-secondary/60 p-3 text-sm">
                    <p className="flex items-center gap-2 font-medium">
                      <Info className="size-4 shrink-0 text-primary" aria-hidden />
                      {t("plan.notCovered")}
                    </p>
                    <ul className="grid gap-1 text-muted-foreground">
                      {option.notCovered.map((item) => (
                        <li key={item.want}>
                          <span className="font-medium text-foreground">{t(`wants.${item.want}`)}:</span> <bdi>{item.why}</bdi>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {plan.tripId ? null : (
                  <div className="flex justify-end">
                    <CreateTripFromPlanButton planId={plan.id} index={index} />
                  </div>
                )}
              </section>
            );
          })}
        />
      ) : null}

      {options.length > 0 && !running ? (
        <p className="text-xs text-muted-foreground">
          {t("plan.disclaimer")} {brief.data.childAges.length > 0 ? t("plan.sharesNote") : null}
        </p>
      ) : null}

      {!running && !failed && !plan.tripId ? <RetryPlanButton planId={plan.id} /> : null}
    </div>
  );
}

/** Kinds of line that go there and back, so they share one card. */
const LEG_KINDS = ["flight", "transfer"] as const;
type LegKind = (typeof LEG_KINDS)[number];
type Leg = { line: PlanLine; direction: "outbound" | "return" };
type PlanBlock = { kind: "line"; line: PlanLine } | { kind: "legs"; category: LegKind; legs: Leg[] };

const isLegKind = (category: LineCategory): category is LegKind => (LEG_KINDS as readonly string[]).includes(category);

/** Cards in the order of the trip itself: getting there, from the airport, where you sleep, then the rest. */
const ORDER: Record<LineCategory, number> = { flight: 0, train: 1, transfer: 2, car: 3, stay: 4, extra: 5, other: 6 };

/** The plan's lines as shown: all flights in one card, all transfers in another, in trip order (ORDER). */
function planBlocks(option: PlanOption): PlanBlock[] {
  const groups = new Map(LEG_KINDS.map((category) => [category, { directions: legDirections(option, category), legs: [] as Leg[] }]));
  const blocks: PlanBlock[] = [];
  for (const line of option.lines) {
    if (!isLegKind(line.category)) {
      blocks.push({ kind: "line", line });
      continue;
    }
    const group = groups.get(line.category)!;
    if (group.legs.length === 0) blocks.push({ kind: "legs", category: line.category, legs: group.legs });
    group.legs.push({ line, direction: group.directions[group.legs.length] });
  }
  // Kinds in trip order; lines of one kind (two stays) keep the planner's order, which sort keeps.
  blocks.sort((a, b) => ORDER[a.kind === "legs" ? a.category : a.line.category] - ORDER[b.kind === "legs" ? b.category : b.line.category]);
  // Way there first, then the way back, each in time order.
  for (const { legs } of groups.values()) {
    legs.sort((a, b) => (a.direction === b.direction ? (a.line.start ?? "").localeCompare(b.line.start ?? "") : a.direction === "outbound" ? -1 : 1));
  }
  return blocks;
}

/** One kind's lines there and back in one card: the way there, a divider, then the way back. */
function LegsCard({ category, legs, group, rates, t }: { category: LegKind; legs: Leg[]; group: Group; rates: Rates; t: Translator<"planner"> }) {
  const Icon = ICONS[category];
  return (
    <li className="flex items-start gap-3 rounded-2xl bg-surface p-3">
      <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl [&_svg]:text-[var(--tone-icon)]", TONES[category])} title={t(`plan.categories.${category}`)}>
        <Icon className={cn("size-4", category === "flight" && "rtl:-scale-x-100")} />
      </span>
      <div className="grid min-w-0 flex-1 divide-y divide-foreground/10">
        {legs.map(({ line, direction }, index) => {
          const DirectionIcon = category === "flight" ? (direction === "outbound" ? PlaneTakeoff : PlaneLanding) : direction === "outbound" ? ArrowRight : ArrowLeft;
          return (
            <div key={index} className="grid gap-1 py-3 first:pt-0 last:pb-0">
              <span className={cn("inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide uppercase", direction === "outbound" ? "text-primary" : "text-info")}>
                <DirectionIcon className="size-3.5 rtl:-scale-x-100" aria-hidden />
                {t(category === "flight" ? `plan.${direction}` : `plan.${direction}Ride`)}
                {line.start ? <span className="font-normal tracking-normal normal-case text-muted-foreground">· {formatDateLong(day(line.start), t.locale)}</span> : null}
              </span>
              <LineDetails line={line} group={group} rates={rates} t={t} />
            </div>
          );
        })}
      </div>
    </li>
  );
}

/** What a price comes to for each child, by age: "age 3: €210 · age 1: free". Nothing without children. payingOnly leaves out those with nothing to pay, for a nursery or lessons one child goes to. */
function ChildShares({ amounts, ages, money, t, className, payingOnly = false }: { amounts: number[]; ages: number[]; money: (amount: number) => string; t: Translator<"planner">; className?: string; payingOnly?: boolean }) {
  if (amounts.length === 0) return null;
  return (
    <span className={className}>
      {amounts
        .flatMap((amount, index) => {
          if (amount > 0) return [t("plan.perChild", { age: String(ages[index]), amount: money(amount) })];
          return payingOnly ? [] : [t("plan.childFree", { age: String(ages[index]) })];
        })
        .join(" · ")}
    </span>
  );
}

function PlanLineRow({ line, group, rates, t }: { line: PlanLine; group: Group; rates: Rates; t: Translator<"planner"> }) {
  const Icon = ICONS[line.category];
  return (
    <li className="flex items-start gap-3 rounded-2xl bg-surface p-3">
      <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl [&_svg]:text-[var(--tone-icon)]", TONES[line.category])} title={t(`plan.categories.${line.category === "other" ? "misc" : line.category}`)}>
        <Icon className="size-4" />
      </span>
      <LineDetails line={line} group={group} rates={rates} t={t} />
    </li>
  );
}

/** A line's title and price, why it was picked, and its links. */
function LineDetails({ line, group, rates, t }: { line: PlanLine; group: Group; rates: Rates; t: Translator<"planner"> }) {
  const amount = lineTotal(line, group);
  // In the brief's currency, so prices compare, with the seller's own price under it. Without a rate, only that.
  const priceCurrency = line.price?.currency ?? rates.to;
  const rate = rates.of[priceCurrency] ?? null;
  const converted = rate != null && priceCurrency !== rates.to;
  const exact = line.price?.kind === "found";
  const money = (value: number) =>
    (exact && !converted ? formatMoney : roughMoney)(value * (rate ?? 1), rate == null ? priceCurrency : rates.to, t.locale);
  // Children with their own fares: shown under the line's price for everyone.
  const fares = line.price?.per === "person" && line.price.children ? lineShares(line, group) : null;
  // Nothing here checks a stay's rooms, so a stay says so and offers the place's other stays for the same nights.
  const otherStays =
    line.category === "stay" && line.place && line.start && line.end
      ? bookingSearchUrl(line.place, line.start.slice(0, 10), line.end.slice(0, 10), group.adults, group.childAges)
      : null;
  // A flight shows its airline's logo even when the link is a flight search; anything else, its site's.
  const logoHost = (line.category === "flight" ? airlineHost(line) : null) ?? siteHost(line.url);
  return (
      <div className="grid min-w-0 flex-1 gap-0.5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <span className="font-medium">
            <bdi>{line.title}</bdi>
          </span>
          {amount != null && line.price ? (
            <span className="text-sm font-medium tabular-nums">
              <Approx show={!exact || converted} />
              {money(amount)}
              {converted && amount > 0 ? (
                <span className="ms-1.5 text-xs font-normal text-muted-foreground">
                  <bdi>{(exact ? formatMoney : roughMoney)(amount, priceCurrency, t.locale)}</bdi>
                </span>
              ) : null}
            </span>
          ) : line.priceIncluded ? (
            <span className="text-xs text-muted-foreground">{t("plan.included")}</span>
          ) : null}
        </div>
        {fares && amount ? (
          <p className="text-xs text-muted-foreground tabular-nums">
            {fares.adult > 0 ? `${t("plan.perAdult", { amount: money(fares.adult) })} · ` : null}
            <ChildShares amounts={fares.children} ages={group.childAges} money={money} t={t} payingOnly={fares.adult === 0} />
          </p>
        ) : null}
        <p className="text-sm text-muted-foreground">{line.why}</p>
        {line.covers?.length ? (
          <ul className="flex flex-wrap gap-1.5 py-0.5">
            {line.covers.map((want) => (
              <li key={want} className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-xs text-foreground/80">
                <Check className="size-3 text-primary" aria-hidden />
                {t(`wants.${want}`)}
              </li>
            ))}
          </ul>
        ) : null}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <a href={line.url} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline">
            {logoHost ? (
              // eslint-disable-next-line @next/next/no-img-element -- a 16px icon from our own route; next/image adds nothing here
              <img src={`/api/site-icon?host=${encodeURIComponent(logoHost)}`} alt="" width={16} height={16} loading="lazy" className="size-4 shrink-0 rounded-[3px] bg-white object-contain" />
            ) : null}
            {line.provider}
            <ExternalLink className="size-3" />
          </a>
          {line.price ? <span>{t(`plan.${line.price.kind}`)}</span> : null}
          {line.price?.sourceUrl ? (
            <a href={line.price.sourceUrl} target="_blank" rel="noopener noreferrer nofollow" className="hover:underline">
              {t("plan.source")}
            </a>
          ) : null}
          {isKnownHost(line.url) ? null : <span>{t("plan.unverified")}</span>}
        </div>
        {line.category === "flight" && !line.flightNumber ? (
          <p className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
            <CalendarSearch className="size-3.5 shrink-0" aria-hidden />
            {t("plan.scheduleUnchecked")}
          </p>
        ) : null}
        {otherStays ? (
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
            <CalendarSearch className="size-3.5 shrink-0" aria-hidden />
            <span>{t("plan.availability")}</span>
            <a href={otherStays} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1 font-medium text-primary hover:underline">
              {t("plan.otherStays", { place: line.place ?? "" })}
              <ExternalLink className="size-3" />
            </a>
          </p>
        ) : null}
      </div>
  );
}
