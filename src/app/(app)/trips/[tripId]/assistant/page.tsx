import { AssistantRequestCard } from "@/components/assistant-request";
import { PageHeader } from "@/components/page-header";
import { StorbertIcon } from "@/components/storbert";
import { StorbertSays } from "@/components/storbert-says";
import { AskAssistantForm, AssistantPoller, PrefillButton } from "@/components/trip-assistant";
import { UseLeft } from "@/components/use-left";
import { getT } from "@/i18n/server";
import { tripGaps } from "@/lib/assistant";
import { followedQuestions } from "@/lib/follow-ups";
import { gapText } from "@/lib/gap-text";
import { tripSnapshot } from "@/lib/plan-runs";
import { plannerConfigured } from "@/lib/planner-agent";
import { runIsStale } from "@/lib/planner";
import { prisma } from "@/lib/prisma";
import { requireTrip } from "@/lib/trip-access";
import { navTitle } from "@/lib/page-title";

export const generateMetadata = () => navTitle("assistant");

/** Ask Storbert: what's missing, a question about the whole trip, and every section's questions and answers. */
export default async function AssistantPage({ params }: { params: Promise<{ tripId: string }> }) {
  const { tripId } = await params;
  const { user } = await requireTrip(tripId);
  const t = await getT("assistant");
  const tStorbert = await getT("storbert");
  const tNav = await getT("nav");
  const [snapshot, requests] = await Promise.all([
    tripSnapshot(tripId),
    prisma.assistantRequest.findMany({
      where: { tripId },
      orderBy: { createdAt: "desc" },
      take: 20,
      include: { run: { select: { progress: true, startedAt: true } }, user: { select: { name: true } } },
    }),
  ]);
  const followed = await followedQuestions(requests);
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
                  <span>{gapText(gap, t)}</span>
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
        {configured ? <UseLeft userId={user.id} kind="questions" className="mb-3" /> : null}
        <AskAssistantForm tripId={tripId} disabled={!configured} examples={[t("ask.example1"), t("ask.example2"), t("ask.example3"), t("ask.example4")]} />
      </section>

      {requests.length > 0 ? (
        <section aria-labelledby="requests-title" className="grid gap-3">
          <h2 id="requests-title" className="text-sm font-semibold">
            {t("requests.title")}
          </h2>
          {requests.map((request) => (
            <AssistantRequestCard key={request.id} request={request} t={t} tNav={tNav} canFollow={configured} follows={followed.get(request.followsId ?? "")} />
          ))}
        </section>
      ) : null}
    </div>
  );
}
