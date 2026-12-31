import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { CreateTripFromPlanButton, PlanPoller, RetryPlanButton } from "@/components/plan-actions";
import { PlanCarousel } from "@/components/plan-carousel";
import { PlanOptionCard } from "@/components/plan-option-card";
import { PlanTranslationBar } from "@/components/plan-translation-bar";
import { PlanProgressSteps } from "@/components/plan-progress";
import { LetVotersJoin, PlanShareLink } from "@/components/plan-share";
import { Storbert, type StorbertMood } from "@/components/storbert";
import { StorbertSays } from "@/components/storbert-says";
import { Button } from "@/components/ui/button";
import { VoteResults } from "@/components/vote-results";
import { getT } from "@/i18n/server";
import { translateOwnPlan } from "@/lib/actions/plan-translation";
import { planVoteUrl } from "@/lib/join-url";
import { optionTotal, planLabels, ratesFor, readOptions } from "@/lib/plan-prices";
import { translatedPlan } from "@/lib/plan-translations";
import { planNames } from "@/lib/plan-votes";
import { runIsStale, travelerCount, TripBrief, type PlanProgress } from "@/lib/planner";
import { webSearchConfigured } from "@/lib/planner-agent";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/trip-access";

export const generateMetadata = async () => ({ title: (await getT("planner"))("plan.title") });

/** How Storbert looks at each stage of the planning. What he says is `storbert.work.<stage>`. */
const STORBERT_AT_WORK: Record<PlanProgress["stage"], StorbertMood> = { thinking: "thinking", searching: "searching", writing: "found", fixing: "thinking" };

export default async function PlanPage({ params, searchParams }: { params: Promise<{ planId: string }>; searchParams: Promise<{ original?: string }> }) {
  const { planId } = await params;
  const { original } = await searchParams;
  const t = await getT("planner");
  const tStorbert = await getT("storbert");
  const tVotes = await getT("votes");
  const user = await requireUser();
  const plan = await prisma.tripPlan.findFirst({
    where: { id: planId, ownerId: user.id },
    include: { runs: { orderBy: { createdAt: "desc" }, take: 1 }, votes: { orderBy: { createdAt: "asc" } } },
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
  const translated = await translatedPlan(plan, readOptions(plan.options), t.locale, original === "1");
  const options = translated.options;
  const rates = await ratesFor(options, brief.data.budget.currency);
  const totals = options.map((option) => optionTotal(option, brief.data, rates));
  const labels = planLabels(options, totals, brief.data, t);
  const travelers = travelerCount(brief.data);

  return (
    <div className="mx-auto grid w-full max-w-3xl grid-cols-[minmax(0,1fr)] gap-6">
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
          <p className="max-w-md text-sm text-muted-foreground">{t(brief.data.trek ? "trek.planningHint" : "plan.planningHint")}</p>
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
            {plan.tripId ? null : <RetryPlanButton planId={plan.id} confirmMessage={plan.votes.length > 0 ? tVotes("againConfirm", { count: plan.votes.length }) : undefined} />}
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
          {plan.votes.some((vote) => vote.userId !== user.id) ? <LetVotersJoin planId={plan.id} allowed={plan.votersMayJoin} url={plan.shareToken ? planVoteUrl(plan.shareToken) : null} askAgain /> : null}
        </div>
      ) : null}

      {!running && translated.bar ? <PlanTranslationBar key={t.locale} {...translated.bar} start={translateOwnPlan.bind(null, planId)} /> : null}
      {!running && options.length > 0 ? (
        <PlanCarousel
          labels={labels}
          slides={options.map((option, index) => (
            <PlanOptionCard key={index} option={option} index={index} brief={brief.data} total={totals[index]} rates={rates} t={t}>
              {plan.tripId ? null : (
                <div className="grid sm:flex sm:justify-end">
                  <CreateTripFromPlanButton planId={plan.id} index={index} />
                </div>
              )}
            </PlanOptionCard>
          ))}
        />
      ) : null}

      {options.length > 0 && !running && (!plan.tripId || plan.votes.length > 0) ? (
        <section aria-labelledby="votes" className="grid grid-cols-[minmax(0,1fr)] gap-4 rounded-3xl bg-card p-5 shadow-soft ring-1 ring-foreground/[0.05] sm:p-6">
          <div className="grid gap-0.5">
            <h2 id="votes" className="scroll-mt-24 font-heading text-xl font-semibold tracking-tight">
              {plan.tripId ? tVotes("results.final") : tVotes("link.title")}
            </h2>
            <p className="text-sm text-pretty text-muted-foreground">{plan.votes.length > 0 ? tVotes("results.voters", { count: plan.votes.length }) : tVotes("link.body")}</p>
          </div>
          {plan.votes.length > 0 || plan.shareToken ? (
            <VoteResults
              names={planNames(labels)}
              votes={plan.votes.map(({ id, name, works, favorite, comment }) => ({ id, name, works, favorite, comment }))}
              planId={plan.id}
              t={tVotes}
            />
          ) : null}
          {plan.tripId ? null : <PlanShareLink planId={plan.id} url={plan.shareToken ? planVoteUrl(plan.shareToken) : null} />}
        </section>
      ) : null}

      {options.length > 0 && !running ? (
        <p className="text-xs text-muted-foreground">
          {t("plan.disclaimer")} {brief.data.childAges.length > 0 ? t("plan.sharesNote") : null}
        </p>
      ) : null}

      {!running && !failed && !plan.tripId ? (
        <RetryPlanButton planId={plan.id} confirmMessage={plan.votes.length > 0 ? tVotes("againConfirm", { count: plan.votes.length }) : undefined} />
      ) : null}
    </div>
  );
}
