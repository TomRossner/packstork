import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";
import { LanguagePicker } from "@/components/language-picker";
import { PlanCarousel } from "@/components/plan-carousel";
import { PlanOptionCard } from "@/components/plan-option-card";
import { PlanTranslationBar } from "@/components/plan-translation-bar";
import { StorbertSays } from "@/components/storbert-says";
import { Button } from "@/components/ui/button";
import { VoteForm } from "@/components/vote-form";
import { VoteResults } from "@/components/vote-results";
import { Wordmark } from "@/components/wordmark";
import { getT } from "@/i18n/server";
import { translateSharedPlan } from "@/lib/actions/plan-translation";
import { formatDateLong } from "@/lib/dates";
import { optionTotal, planLabels, ratesFor, readOptions } from "@/lib/plan-prices";
import { translatedPlan } from "@/lib/plan-translations";
import { forSharing, planNames, VOTE_TOKEN } from "@/lib/plan-votes";
import { travelerCount, TripBrief } from "@/lib/planner";
import { prisma } from "@/lib/prisma";
import { currentUser } from "@/lib/trip-access";
import { voterKey } from "@/lib/voter";

export const metadata: Metadata = { robots: { index: false, follow: false }, referrer: "no-referrer" };

/**
 * Where a group votes on someone's plans, with no account needed. It shows the plans as their owner sees them,
 * but not the budget, the note or what was ticked. Voting closes when a trip is made from one of them.
 */
export default async function VotePage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ original?: string }> }) {
  const { token } = await params;
  const { original } = await searchParams;
  if (!VOTE_TOKEN.test(token)) notFound();
  const plan = await prisma.tripPlan.findUnique({
    where: { shareToken: token },
    select: {
      id: true,
      ownerId: true,
      tripId: true,
      brief: true,
      options: true,
      locale: true,
      chosen: true,
      votersMayJoin: true,
      owner: { select: { name: true } },
      trip: { select: { joinToken: true } },
      runs: { orderBy: { createdAt: "desc" }, take: 1, select: { id: true, createdAt: true } },
      votes: { orderBy: { createdAt: "asc" } },
    },
  });
  const brief = TripBrief.safeParse(plan?.brief);
  if (!plan || !brief.success) notFound();

  const [t, tPlanner, tNav, user, key] = await Promise.all([getT("votes"), getT("planner"), getT("nav"), currentUser(), voterKey(plan.id)]);
  const translated = await translatedPlan(plan, readOptions(plan.options), t.locale, original === "1");
  const options = translated.options.map(forSharing);
  const rates = await ratesFor(options, brief.data.budget.currency);
  const totals = options.map((option) => optionTotal(option, brief.data, rates));
  const labels = planLabels(options, totals, brief.data, tPlanner);
  const names = planNames(labels);
  const run = plan.runs[0];
  const mine = plan.votes.find((vote) => user && vote.userId === user.id) ?? plan.votes.find((vote) => key && vote.voterKey === key) ?? null;
  const isOwner = user?.id === plan.ownerId;
  const closed = plan.tripId != null;
  const picked = plan.chosen == null ? undefined : names[plan.chosen];
  const owner = plan.owner.name.trim().split(/\s+/)[0];

  return (
    <main className="atmo-wash min-h-dvh w-full px-4 py-8">
      <div className="mx-auto grid w-full max-w-3xl gap-6">
        <header className="flex items-center justify-between gap-3">
          <Link href="/" aria-label="Packstork">
            <Wordmark />
          </Link>
          <LanguagePicker compact />
        </header>

        {isOwner ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-card p-3 ps-4 text-sm shadow-soft ring-1 ring-foreground/[0.05]">
            <span>{t("page.own")}</span>
            <Button size="sm" variant="outline" nativeButton={false} render={<Link href={`/trips/plan/${plan.id}`} />}>
              <ArrowLeft className="rtl:rotate-180" />
              {t("page.back")}
            </Button>
          </div>
        ) : null}

        <div className="grid gap-1">
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-balance">{owner ? t("page.title", { name: owner }) : t("page.titleAnon")}</h1>
          <p className="text-muted-foreground">{tPlanner("plan.summary", { travelers: String(travelerCount(brief.data)), origin: brief.data.origin })}</p>
        </div>

        {closed ? (
          <section className="grid gap-3 rounded-3xl bg-card p-5 shadow-soft ring-1 ring-foreground/[0.05]">
            <p className="flex items-center gap-2 font-medium">
              <Lock className="size-4 shrink-0 text-primary" aria-hidden />
              {picked ? t("page.closed", { plan: picked }) : t("page.closedAnon")}
            </p>
            {!mine || isOwner ? null : plan.votersMayJoin && plan.trip ? (
              <>
                <p className="text-sm text-muted-foreground">{t("page.joinBody")}</p>
                <Button variant="cta" className="w-full sm:w-fit" nativeButton={false} render={<Link href={`/join/${plan.trip.joinToken}`} prefetch={false} />}>
                  {t("page.join")}
                </Button>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">{t("page.waiting")}</p>
            )}
          </section>
        ) : options.length > 0 ? (
          <StorbertSays mood="found" settle lines={[t("page.hello")]} />
        ) : null}

        {options.length === 0 ? (
          <StorbertSays mood="searching" lines={[t("page.preparing")]} />
        ) : (
          <>
            {translated.bar ? <PlanTranslationBar key={t.locale} {...translated.bar} start={translateSharedPlan.bind(null, token)} /> : null}
            <PlanCarousel
              labels={labels}
              slides={options.map((option, index) => (
                <PlanOptionCard key={index} option={option} index={index} brief={brief.data} total={totals[index]} rates={rates} t={tPlanner} voteToken={token} />
              ))}
            />
            {run ? <p className="text-xs text-muted-foreground">{t("page.checked", { date: formatDateLong(run.createdAt, t.locale) })}</p> : null}

            {closed ? null : (
              <section aria-labelledby="vote" className="grid gap-4 rounded-3xl bg-card p-5 shadow-soft ring-1 ring-foreground/[0.05] sm:p-6">
                <div className="grid gap-0.5">
                  <h2 id="vote" className="font-heading text-xl font-semibold tracking-tight">
                    {t("form.title")}
                  </h2>
                  <p className="text-sm text-muted-foreground">{t("form.hint")}</p>
                </div>
                <VoteForm
                  key={run?.id}
                  token={token}
                  round={run?.id ?? ""}
                  labels={labels}
                  mine={mine ? { name: mine.name, works: mine.works, favorite: mine.favorite, comment: mine.comment } : null}
                  accountName={user?.name?.trim() || null}
                />
              </section>
            )}

            {/* Shown once they've voted, so the first votes don't decide for everyone else. */}
            {mine || isOwner || closed ? (
              <section aria-labelledby="results" className="grid gap-4 rounded-3xl bg-card p-5 shadow-soft ring-1 ring-foreground/[0.05] sm:p-6">
                <h2 id="results" className="font-heading text-xl font-semibold tracking-tight">
                  {closed ? t("results.final") : t("results.title")}
                </h2>
                <VoteResults names={names} votes={plan.votes.map(({ id, name, works, favorite, comment }) => ({ id, name, works, favorite, comment }))} t={t} />
              </section>
            ) : null}
          </>
        )}
        <p className="text-center text-xs text-muted-foreground">
          <Link href="/" className="underline-offset-4 hover:underline">
            {t("page.about")}
          </Link>{" "}
          · <Link href="/privacy" className="underline-offset-4 hover:underline">{tNav("privacy")}</Link>
        </p>
      </div>
    </main>
  );
}
