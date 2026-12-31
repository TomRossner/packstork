import { Vote } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader, SectionHeading } from "@/components/page-header";
import { NewPollButton, PollCard } from "@/components/polls";
import { getT } from "@/i18n/server";
import { dateKey, eachDate } from "@/lib/dates";
import { loadPolls } from "@/lib/poll-views";
import { prisma } from "@/lib/prisma";
import { requireTrip } from "@/lib/trip-access";
import { loadComments } from "@/lib/trip-comments";
import { navTitle } from "@/lib/page-title";

export const generateMetadata = () => navTitle("votes");

/** Votes inside the trip: open ones to answer, then what was decided. */
export default async function VotesPage({ params }: { params: Promise<{ tripId: string }> }) {
  const { tripId } = await params;
  const { trip, membership } = await requireTrip(tripId);
  const viewer = { id: membership.userId, admin: membership.role === "ADMIN" };
  const [t, polls, comments, destinations, me] = await Promise.all([
    getT("polls"),
    loadPolls(tripId, viewer),
    loadComments(tripId, viewer),
    prisma.destination.findMany({ where: { tripId }, orderBy: [{ startDate: "asc" }, { endDate: "asc" }, { sortOrder: "asc" }], select: { id: true, name: true } }),
    prisma.user.findUniqueOrThrow({ where: { id: viewer.id }, select: { id: true, name: true, imageKey: true } }),
  ]);
  const setup = { currency: trip.baseCurrency, destinations, tripDays: eachDate(trip.startDate, trip.endDate).map(dateKey) };
  const cards = (closed: boolean) =>
    polls
      .filter((poll) => poll.closed === closed)
      .map((poll) => (
        <PollCard key={poll.id} tripId={tripId} poll={poll} viewer={me} setup={setup} thread={{ tripId, target: `poll-${poll.id}`, comments: comments.get(`poll-${poll.id}`) ?? [] }} />
      ));
  const open = cards(false);
  const decided = cards(true);

  return (
    <div className="grid gap-6">
      <PageHeader as="h2" title={t("page.title")} description={t("page.intro")} actions={<NewPollButton tripId={tripId} />} />
      {polls.length === 0 ? (
        <EmptyState icon={Vote} title={t("page.emptyTitle")}>
          {t("page.emptyBody")}
        </EmptyState>
      ) : null}
      {open.length > 0 ? <div className="grid items-start gap-4 xl:grid-cols-2">{open}</div> : null}
      {decided.length > 0 ? (
        <section className="grid gap-4">
          <SectionHeading title={t("page.decided")} />
          <div className="grid items-start gap-4 xl:grid-cols-2">{decided}</div>
        </section>
      ) : null}
    </div>
  );
}
