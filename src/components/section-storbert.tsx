import { AssistantRequestCard } from "@/components/assistant-request";
import { StorbertPanel } from "@/components/storbert-panel";
import { getT } from "@/i18n/server";
import { followedQuestions } from "@/lib/follow-ups";
import { runIsStale } from "@/lib/planner";
import { prisma } from "@/lib/prisma";
import type { StorbertSection } from "@/lib/storbert-sections";

/** Answers shown in a section's panel; the rest are on Ask Storbert. */
const SHOWN = 3;

/**
 * Storbert's button for one trip section, with a panel to ask about it and the section's last answers. Goes in
 * the section's PageHeader. Leave it out when the AI isn't set up (plannerConfigured).
 */
export async function SectionStorbert({ tripId, section }: { tripId: string; section: StorbertSection }) {
  const [t, tNav, requests] = await Promise.all([
    getT("assistant"),
    getT("nav"),
    prisma.assistantRequest.findMany({
      where: { tripId, section, status: { not: "DISCARDED" } },
      orderBy: { createdAt: "desc" },
      take: SHOWN,
      include: { run: { select: { progress: true, startedAt: true } }, user: { select: { name: true } } },
    }),
  ]);
  const followed = await followedQuestions(requests);
  const newest = requests[0];
  const working = requests.some((request) => request.status === "RUNNING" && !runIsStale(request.run?.startedAt ?? request.createdAt));
  return (
    <StorbertPanel tripId={tripId} section={section} working={working} answer={!working && newest?.status === "READY" ? newest.id : null}>
      {requests.length > 0
        ? requests.map((request) => <AssistantRequestCard key={request.id} request={request} t={t} tNav={tNav} inSection canFollow follows={followed.get(request.followsId ?? "")} />)
        : null}
    </StorbertPanel>
  );
}
