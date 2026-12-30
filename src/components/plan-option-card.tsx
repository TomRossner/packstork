import { ArrowLeft, ArrowRight, CalendarSearch, Check, ExternalLink, Info, Sparkles } from "lucide-react";
import { BedFill, BusFill, CarFill, HikeFill, TentFill, TicketFill, TrainFill } from "@/components/icons/filled";
import { Plane, PlaneLanding, PlaneTakeoff } from "@/components/icons/planes";
import { Approx } from "@/components/plan-carousel";
import type { Translator } from "@/i18n/translate";
import { airlineHost } from "@/lib/airline-sites";
import { formatDateLong, formatDateRange } from "@/lib/dates";
import { roughMoney, type OptionTotal, type Rates } from "@/lib/plan-prices";
import { bookingSearchUrl, isKnownHost, legDirections, lineShares, lineTotal, nightsBetween, type Group, type LineCategory, type PlanLine, type PlanOption, type TripBrief } from "@/lib/planner";
import type { TrekStage } from "@/lib/trek";
import { trekNumbers } from "@/lib/trek-text";
import { cn, formatMoney } from "@/lib/utils";

const ICONS: Record<LineCategory, React.ComponentType<{ className?: string }>> = {
  flight: Plane,
  stay: BedFill,
  car: CarFill,
  transfer: BusFill,
  train: TrainFill,
  extra: TicketFill,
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

const day = (iso: string) => new Date(`${iso.slice(0, 10)}T00:00:00Z`);

/** One suggested plan: what it costs, each part with its link, and what it leaves out. The owner's page and the voting page show the same card. */
export function PlanOptionCard({
  option,
  index,
  brief,
  total: optionTotal,
  rates,
  t,
  voteToken,
  children,
}: {
  option: PlanOption;
  index: number;
  brief: TripBrief;
  total: OptionTotal;
  rates: Rates;
  t: Translator<"planner">;
  /** On the voting page, its link's code, which lets a guest load the sites' icons. */
  voteToken?: string;
  /** Goes under the plan, such as the button that makes a trip from it. */
  children?: React.ReactNode;
}) {
  const { total, shares, partial, priced, estimated } = optionTotal;
  const money = (amount: number) => (estimated ? roughMoney : formatMoney)(amount, brief.budget.currency, t.locale);
  const nights = nightsBetween(option.startDate, option.endDate);
  return (
    <section aria-labelledby={`option-${index}`} className="grid gap-4 rounded-3xl bg-card p-5 shadow-soft ring-1 ring-foreground/[0.05] sm:p-6">
      <header className="grid gap-3 sm:flex sm:items-start sm:justify-between sm:gap-6">
        <div className="grid min-w-0 gap-1">
          <span className="text-xs font-semibold tracking-wide text-primary uppercase">{t(`plan.tiers.${option.tier}`)}</span>
          <h2 id={`option-${index}`} className="font-heading text-xl font-semibold">
            <bdi>{option.title}</bdi>
          </h2>
          <p className="text-sm text-muted-foreground"><bdi>{option.pitch}</bdi></p>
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
              <ChildShares amounts={shares.children} ages={brief.childAges} money={money} t={t} className="text-sm text-muted-foreground" />
              {partial ? <span className="text-xs text-muted-foreground">{t("plan.partial")}</span> : null}
            </>
          ) : (
            <span className="text-sm text-muted-foreground">{t("plan.noPrice")}</span>
          )}
        </div>
      </header>
      {option.stages?.length ? <TrekDays stages={option.stages} t={t} /> : null}
      <ul className="grid gap-2">
        {planBlocks(option).map((block, blockIndex) =>
          block.kind === "legs" ? (
            <LegsCard key={blockIndex} category={block.category} legs={block.legs} group={brief} rates={rates} t={t} voteToken={voteToken} />
          ) : (
            <PlanLineRow key={blockIndex} line={block.line} group={brief} rates={rates} t={t} voteToken={voteToken} />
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
      {children}
    </section>
  );
}

/** A trek's days of walking, each with its numbers, and a reminder to check them on a map. */
function TrekDays({ stages, t }: { stages: TrekStage[]; t: Translator<"planner"> }) {
  return (
    <section aria-label={t("trek.days")} className="flex items-start gap-3 rounded-2xl bg-surface p-3">
      <span className="tone-emerald grid size-9 shrink-0 place-items-center rounded-xl [&_svg]:text-[var(--tone-icon)]">
        <HikeFill className="size-4" />
      </span>
      <div className="grid min-w-0 flex-1 gap-2">
        <h3 className="font-medium">{t("trek.days")}</h3>
        <ol className="grid divide-y divide-foreground/10">
          {stages.map((stage) => (
            <li key={stage.date} className="grid gap-0.5 py-2.5 first:pt-0 last:pb-0">
              <span className="text-xs text-muted-foreground">{formatDateLong(day(stage.date), t.locale)}</span>
              <span className="text-sm font-medium">
                <bdi>{stage.from}</bdi> – <bdi>{stage.to}</bdi>
              </span>
              <span className="text-xs text-muted-foreground tabular-nums">{trekNumbers(stage, t)}</span>
              {stage.note ? (
                <p className="text-sm text-muted-foreground">
                  <bdi>{stage.note}</bdi>
                </p>
              ) : null}
            </li>
          ))}
        </ol>
        <p className="flex items-start gap-2 text-xs text-muted-foreground">
          <Info className="mt-px size-3.5 shrink-0 text-primary" aria-hidden />
          {t("trek.check")}
        </p>
      </div>
    </section>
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
function LegsCard({ category, legs, group, rates, t, voteToken }: { category: LegKind; legs: Leg[]; group: Group; rates: Rates; t: Translator<"planner">; voteToken?: string }) {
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
              <LineDetails line={line} group={group} rates={rates} t={t} voteToken={voteToken} />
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

function PlanLineRow({ line, group, rates, t, voteToken }: { line: PlanLine; group: Group; rates: Rates; t: Translator<"planner">; voteToken?: string }) {
  const Icon = line.sleep === "campsite" || line.sleep === "wildCamp" ? TentFill : ICONS[line.category];
  return (
    <li className="flex items-start gap-3 rounded-2xl bg-surface p-3">
      <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl [&_svg]:text-[var(--tone-icon)]", TONES[line.category])} title={t(`plan.categories.${line.category === "other" ? "misc" : line.category}`)}>
        <Icon className="size-4" />
      </span>
      <LineDetails line={line} group={group} rates={rates} t={t} voteToken={voteToken} />
    </li>
  );
}

/** A line's title and price, why it was picked, and its links. */
function LineDetails({ line, group, rates, t, voteToken }: { line: PlanLine; group: Group; rates: Rates; t: Translator<"planner">; voteToken?: string }) {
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
    line.category === "stay" && (!line.sleep || line.sleep === "valley") && line.place && line.start && line.end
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
          ) : line.sleep === "wildCamp" ? (
            <span className="text-xs text-muted-foreground">{t("trek.wild")}</span>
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
        <p className="text-sm text-muted-foreground"><bdi>{line.why}</bdi></p>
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
              <img src={`/api/site-icon?host=${encodeURIComponent(logoHost)}${voteToken ? `&vote=${voteToken}` : ""}`} alt="" width={16} height={16} loading="lazy" className="size-4 shrink-0 rounded-[3px] bg-white object-contain" />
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
        {line.sleep && line.sleep !== "valley" ? (
          <p className="mt-1 flex items-start gap-2 text-xs text-muted-foreground">
            {line.sleep === "wildCamp" ? <Info className="size-3.5 shrink-0" aria-hidden /> : <CalendarSearch className="size-3.5 shrink-0" aria-hidden />}
            {t(line.sleep === "wildCamp" ? "trek.wildRules" : "trek.bookEarly")}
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
