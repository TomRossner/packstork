import type { Metadata } from "next";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import {
  BedFill,
  BellFill,
  CalendarFill,
  ChecklistFill,
  DocumentFill,
  HangerFill,
  HomeFill,
  IdCardFill,
  InsuranceFill,
  LuggageFill,
  MapFill,
  PartlyCloudyFill,
  PeopleFill,
  PersonFill,
  PinFill,
  SirenFill,
  TicketFill,
  VoteFill,
  WalletFill,
} from "@/components/icons/filled";
import {
  ChevronDown,
  Crown,
  Plus,
  ScanLine,
  Sparkles,
  UserPlus,
  Smartphone,
} from "lucide-react";
import { MeetStorbert } from "@/components/meet-storbert";
import { StorbertIcon } from "@/components/storbert";
import { Button } from "@/components/ui/button";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT("guide");
  return { title: t("how.metaTitle"), description: t("how.metaDescription") };
}

/** A card's copy lives at `<group>.<id>.title`, `.body`, and `.p1`…`.p<points>` in the guide messages. */
type Feature = { id: string; icon: LucideIcon | typeof StorbertIcon; points: number; tone: string };

const steps: { id: string; icon: LucideIcon; tone: string }[] = [
  { id: "create", icon: Plus, tone: "tone-orange" },
  { id: "group", icon: UserPlus, tone: "tone-sky" },
  { id: "plan", icon: PinFill, tone: "tone-emerald" },
  { id: "pack", icon: LuggageFill, tone: "tone-amber" },
];

// The same colours as the trip menu, so each part is recognisable in both places.
const tripSections: Feature[] = [
  { id: "overview", icon: HomeFill, points: 6, tone: "tone-emerald" },
  { id: "map", icon: MapFill, points: 2, tone: "tone-teal" },
  { id: "weather", icon: PartlyCloudyFill, points: 3, tone: "tone-sky" },
  { id: "schedule", icon: CalendarFill, points: 4, tone: "tone-indigo" },
  { id: "stays", icon: BedFill, points: 3, tone: "tone-violet" },
  { id: "votes", icon: VoteFill, points: 2, tone: "tone-green" },
  { id: "assistant", icon: StorbertIcon, points: 5, tone: "tone-cyan" },
  { id: "money", icon: WalletFill, points: 6, tone: "tone-lime" },
  { id: "documents", icon: DocumentFill, points: 4, tone: "tone-orange" },
  { id: "insurance", icon: InsuranceFill, points: 2, tone: "tone-rose" },
  { id: "emergency", icon: SirenFill, points: 2, tone: "tone-red" },
  { id: "packing", icon: LuggageFill, points: 4, tone: "tone-amber" },
  { id: "todos", icon: ChecklistFill, points: 3, tone: "tone-fuchsia" },
];

/** What people would otherwise miss, at `tips.<id>`. Everything else is found by using the app. */
const tips: { id: string; icon: LucideIcon; tone: string }[] = [
  { id: "vote", icon: VoteFill, tone: "tone-cyan" },
  { id: "booking", icon: DocumentFill, tone: "tone-emerald" },
  { id: "receipt", icon: ScanLine, tone: "tone-orange" },
  { id: "closet", icon: HangerFill, tone: "tone-violet" },
  { id: "tickets", icon: TicketFill, tone: "tone-sky" },
  { id: "family", icon: PeopleFill, tone: "tone-amber" },
];

const accountSections: Feature[] = [
  { id: "closet", icon: HangerFill, points: 1, tone: "tone-violet" },
  { id: "documents", icon: IdCardFill, points: 1, tone: "tone-orange" },
  { id: "notifications", icon: BellFill, points: 2, tone: "tone-sky" },
  { id: "app", icon: Smartphone, points: 3, tone: "tone-teal" },
  { id: "profile", icon: PersonFill, points: 3, tone: "tone-emerald" },
  { id: "premium", icon: Crown, points: 2, tone: "tone-amber" },
];

function FeatureCard({
  title,
  body,
  points,
  icon: Icon,
  tone,
}: {
  title: string;
  body: string;
  points: string[];
  icon: Feature["icon"];
  tone: string;
}) {
  return (
    // Folded: the name and one line are enough to find a section, and it opens for the rest.
    <details className="group/feature rounded-3xl bg-card shadow-soft ring-1 ring-foreground/[0.05]">
      <summary className="flex cursor-pointer list-none items-start gap-3 rounded-3xl p-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:p-5 [&::-webkit-details-marker]:hidden">
        {Icon === StorbertIcon ? (
          <StorbertIcon className="size-10 shrink-0" />
        ) : (
          <span className={`${tone} grid size-10 shrink-0 place-items-center rounded-2xl`}>
            <Icon className="size-5 text-[var(--tone-icon)]" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h3 className="font-heading text-base font-semibold">{title}</h3>
          <p className="text-sm text-pretty text-muted-foreground max-md:group-not-open/feature:line-clamp-1">{body}</p>
        </div>
        <ChevronDown
          aria-hidden
          className="mt-0.5 size-5 shrink-0 text-muted-foreground transition-transform group-open/feature:rotate-180 motion-reduce:transition-none"
        />
      </summary>
      <ul className="grid gap-2 ps-[4.25rem] pe-5 pb-5 text-sm sm:ps-[4.5rem]">
        {points.map((point) => (
          <li key={point} className="flex gap-2">
            <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-primary opacity-60" />
            <span className="min-w-0">{point}</span>
          </li>
        ))}
      </ul>
    </details>
  );
}

export default async function HowItWorksPage() {
  const t = await getT("guide");
  const tNav = await getT("nav");
  const tStorbert = await getT("storbert");
  const card = (group: "trip" | "account", feature: Feature) => {
    const base = `how.${group}.${feature.id}`;
    return (
      <FeatureCard
        key={feature.id}
        icon={feature.icon}
        tone={feature.tone}
        title={
          // The trip's first page is called Trip home in the menu.
          group === "trip" && feature.id === "overview" ? tNav("overview") : t.dynamic(`${base}.title`, undefined, feature.id)
        }
        body={t.dynamic(`${base}.body`, undefined, "")}
        points={Array.from({ length: feature.points }, (_, index) => t.dynamic(`${base}.p${index + 1}`, undefined, ""))}
      />
    );
  };

  return (
    <div className="grid gap-10">
      <header className="grid gap-2">
        <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">{t("how.heading")}</h1>
        <p className="max-w-2xl text-muted-foreground">{t("how.intro")}</p>
      </header>

      <section aria-labelledby="getting-started" className="grid gap-4">
        <h2 id="getting-started" className="font-heading text-xl font-semibold tracking-tight">
          {t("how.gettingStarted")}
        </h2>
        <ol className="stagger grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <li
                key={step.id}
                style={{ "--i": index } as React.CSSProperties}
                className="flex animate-fade-up flex-col gap-2 rounded-3xl bg-card p-5 shadow-soft ring-1 ring-foreground/[0.05]"
              >
                <div className="flex items-center justify-between">
                  <span className={`${step.tone} grid size-11 place-items-center rounded-2xl`}>
                    <Icon className="size-5 text-[var(--tone-icon)]" />
                  </span>
                  <span className="font-heading text-4xl font-semibold text-foreground/10 tabular-nums">
                    {(index + 1).toLocaleString(t.locale)}
                  </span>
                </div>
                <h3 className="font-heading font-semibold">{t.dynamic(`how.steps.${step.id}.title`, undefined, step.id)}</h3>
                <p className="text-sm text-muted-foreground">{t.dynamic(`how.steps.${step.id}.body`, undefined, "")}</p>
              </li>
            );
          })}
        </ol>
      </section>

      <MeetStorbert
        action={
          <Button nativeButton={false} variant="cta" render={<Link href="/trips/plan" />}>
            {tStorbert("plan")}
          </Button>
        }
      />

      <section aria-labelledby="worth-knowing" className="grid gap-4">
        <div className="grid gap-1">
          <h2 id="worth-knowing" className="font-heading text-xl font-semibold tracking-tight">
            {t("how.worthKnowing")}
          </h2>
          <p className="text-sm text-muted-foreground">{t("how.worthKnowingBody")}</p>
        </div>
        <ul className="grid gap-x-8 gap-y-5 rounded-3xl bg-card p-5 shadow-soft ring-1 ring-foreground/[0.05] sm:grid-cols-2 sm:p-6 lg:grid-cols-3">
          {tips.map(({ id, icon: Icon, tone }) => (
            <li key={id} className="flex gap-3">
              <span className={`${tone} grid size-10 shrink-0 place-items-center rounded-2xl`}>
                <Icon className="size-5 text-[var(--tone-icon)]" />
              </span>
              <div className="grid min-w-0 content-start gap-0.5">
                <h3 className="font-medium">{t.dynamic(`how.tips.${id}.title`, undefined, id)}</h3>
                <p className="text-sm text-pretty text-muted-foreground">{t.dynamic(`how.tips.${id}.body`, undefined, "")}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="inside-a-trip" className="grid gap-4">
        <div className="grid gap-1">
          <h2 id="inside-a-trip" className="font-heading text-xl font-semibold tracking-tight">
            {t("how.insideTrip")}
          </h2>
          <p className="text-sm text-muted-foreground">{t("how.insideTripBody")}</p>
        </div>
        <div className="grid items-start gap-3 md:grid-cols-2">
          {tripSections.map((feature) => card("trip", feature))}
        </div>
      </section>

      <section aria-labelledby="your-account" className="grid gap-4">
        <div className="grid gap-1">
          <h2 id="your-account" className="font-heading text-xl font-semibold tracking-tight">
            {t("how.yourAccount")}
          </h2>
          <p className="text-sm text-muted-foreground">{t("how.yourAccountBody")}</p>
        </div>
        <div className="grid items-start gap-3 md:grid-cols-2">{accountSections.map((feature) => card("account", feature))}</div>
      </section>

      <section className="tone-violet flex flex-col items-start gap-4 rounded-3xl p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-3">
          <Sparkles className="mt-0.5 size-5 shrink-0 text-[var(--tone-icon)]" />
          <p className="text-sm">
            <span className="font-medium">{t("how.readingTitle")}</span>{" "}
            <span className="opacity-85">{t("how.readingBody")}</span>
          </p>
        </div>
        <Button nativeButton={false} variant="cta" className="w-full shrink-0 sm:w-auto" render={<Link href="/trips" />}>
          {t("how.goToTrips")}
        </Button>
      </section>
    </div>
  );
}
