import Link from "next/link";
import { ChevronRight, Loader2, Vote as VoteIcon } from "lucide-react";
import { InlineAction } from "@/components/action-form";
import { SectionHeading } from "@/components/page-header";
import { getT } from "@/i18n/server";
import { deletePlan } from "@/lib/actions/plan-votes";
import { formatDateRange } from "@/lib/dates";
import { readOptions } from "@/lib/plan-prices";
import { briefWindow, mainPlace, runIsStale, TripBrief } from "@/lib/planner";
import { prisma } from "@/lib/prisma";

const day = (iso: string) => new Date(`${iso.slice(0, 10)}T00:00:00Z`);

/** Plans that aren't a trip yet, so they can be opened again, with how many people have voted. */
export async function SavedPlans({ userId }: { userId: string }) {
  const plans = await prisma.tripPlan.findMany({
    where: { ownerId: userId, tripId: null },
    orderBy: { createdAt: "desc" },
    take: 12,
    select: {
      id: true,
      brief: true,
      options: true,
      runs: { orderBy: { createdAt: "desc" }, take: 1, select: { ms: true, startedAt: true } },
      _count: { select: { votes: true } },
    },
  });
  if (plans.length === 0) return null;
  const t = await getT("votes");
  const list = new Intl.ListFormat(t.locale, { type: "conjunction" });

  return (
    <section className="grid gap-4">
      <SectionHeading title={t("saved.title")} />
      <ul className="grid gap-2 lg:grid-cols-2">
        {plans.map((plan) => {
          const brief = TripBrief.safeParse(plan.brief);
          if (!brief.success) return null;
          const options = readOptions(plan.options);
          const places = brief.data.places.length > 0 ? brief.data.places : [...new Set(options.map((option) => mainPlace(option).split(",")[0]))];
          const window = briefWindow(brief.data);
          const run = plan.runs[0];
          const planning = Boolean(run && run.ms === 0 && !runIsStale(run.startedAt));
          return (
            <li key={plan.id} className="flex items-center gap-2 rounded-2xl bg-card p-2 ps-4 shadow-soft ring-1 ring-foreground/[0.05]">
              <Link href={`/trips/plan/${plan.id}`} className="group/plan flex min-w-0 flex-1 items-center gap-3 rounded-xl py-2 outline-none focus-visible:ring-4 focus-visible:ring-ring/30">
                <span className="grid min-w-0 flex-1">
                  <span className="truncate font-medium group-hover/plan:underline">
                    <bdi>{places.length > 0 ? list.format(places) : t("saved.anywhere")}</bdi>
                  </span>
                  <span className="flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
                    {formatDateRange(day(window.from), day(window.to), t.locale)}
                    {planning ? (
                      <span className="inline-flex items-center gap-1">
                        <Loader2 className="size-3.5 animate-spin" aria-hidden />
                        {t("saved.planning")}
                      </span>
                    ) : plan._count.votes > 0 ? (
                      <span className="inline-flex items-center gap-1 font-medium text-primary">
                        <VoteIcon className="size-3.5" aria-hidden />
                        {t("saved.votes", { count: plan._count.votes })}
                      </span>
                    ) : null}
                  </span>
                </span>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden />
              </Link>
              <InlineAction action={deletePlan.bind(null, plan.id)} label={t("saved.remove")} confirmMessage={t("saved.removeConfirm")} iconOnly />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
