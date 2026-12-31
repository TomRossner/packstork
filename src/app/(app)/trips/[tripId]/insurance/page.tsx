import { InsuranceBoard } from "@/components/insurance-board";
import { SectionStorbert } from "@/components/section-storbert";
import { plannerConfigured } from "@/lib/planner-agent";
import { getLocale } from "@/i18n/server";
import { dateKey, formatDate, formatDateLong } from "@/lib/dates";
import { isolateName } from "@/lib/bidi";
import { insuranceCover } from "@/lib/insurance-cover";
import { prisma } from "@/lib/prisma";
import { acceptedMembers, requireTrip } from "@/lib/trip-access";
import { navTitle } from "@/lib/page-title";

export const generateMetadata = () => navTitle("insurance");

export default async function InsurancePage({ params }: { params: Promise<{ tripId: string }> }) {
  const { tripId } = await params;
  const { trip, user } = await requireTrip(tripId);
  const locale = await getLocale();
  const [members, policies] = await Promise.all([
    acceptedMembers(tripId),
    prisma.insurancePolicy.findMany({
      where: { tripId },
      include: { user: true, document: true, expense: true },
      orderBy: { startDate: "asc" },
    }),
  ]);

  const cover = insuranceCover(members.map((member) => member.userId), policies, trip);
  const names = new Intl.ListFormat(locale, { type: "conjunction" });
  const namesOf = (ids: string[]) => names.format(members.filter((member) => ids.includes(member.userId)).map((member) => isolateName(member.user.name)));

  return (
    <InsuranceBoard
      uninsured={{ none: namesOf(cover.none), partial: namesOf(cover.partial) }}
      tripId={tripId}
      storbert={plannerConfigured() ? <SectionStorbert tripId={tripId} section="insurance" /> : null}
      currency={trip.baseCurrency}
      defaultTravelerId={user.id}
      defaultStart={formatDate(trip.startDate)}
      defaultEnd={formatDate(trip.endDate)}
      today={dateKey(new Date())}
      members={members.map((member) => ({ id: member.userId, name: member.user.name }))}
      policies={policies.map((policy) => ({
        id: policy.id,
        provider: policy.provider,
        type: policy.type,
        policyNumber: policy.policyNumber,
        hotline: policy.hotline,
        startDate: formatDate(policy.startDate),
        endDate: formatDate(policy.endDate),
        startLabel: formatDateLong(policy.startDate, locale),
        endLabel: formatDateLong(policy.endDate, locale),
        notes: policy.notes,
        userId: policy.userId,
        userName: policy.user.name,
        userImageKey: policy.user.imageKey,
        imageKey: policy.document?.storageKey ?? null,
        imageMimeType: policy.document?.mimeType ?? null,
        amount: policy.expense ? String(policy.expense.amount) : null,
        currency: policy.expense?.currency ?? null,
      }))}
    />
  );
}
