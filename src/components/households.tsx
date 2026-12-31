import { cache } from "react";
import { HouseholdsDialog } from "@/components/households-dialog";
import { groupBy } from "@/lib/households";
import { prisma } from "@/lib/prisma";
import type { acceptedMembers } from "@/lib/trip-access";

type Members = Awaited<ReturnType<typeof acceptedMembers>>;

const householdRows = cache((tripId: string) => prisma.householdMember.findMany({ where: { tripId }, orderBy: { userId: "asc" } }));

/** Guests someone pays for aren't chosen: they come along with that person. */
const choosable = (members: Members) =>
  members.filter((member) => !member.user.guestPayerId).map((member) => ({ id: member.userId, name: member.user.name, imageKey: member.user.imageKey }));

/** The trip's couples and families, with who is on the trip now. */
export async function householdsOf(tripId: string, members: Members) {
  const people = choosable(members);
  const groups = groupBy(await householdRows(tripId), (row) => row.householdId);
  return [...groups]
    .map(([id, rows]) => ({ id, members: people.filter((person) => rows.some((row) => row.userId === person.id)) }))
    .filter((household) => household.members.length > 1);
}

/** Opens the dialog that puts couples and families together. Not there for two people, who would have nobody left to settle with. */
export async function Households({
  tripId,
  members,
  viewerId,
  isAdmin,
  triggerClassName,
}: {
  tripId: string;
  members: Members;
  viewerId: string;
  isAdmin: boolean;
  triggerClassName?: string;
}) {
  const households = await householdsOf(tripId, members);
  const people = choosable(members);
  if (people.length < 3 && households.length === 0) return null;
  return <HouseholdsDialog tripId={tripId} people={people} households={households} viewerId={viewerId} isAdmin={isAdmin} triggerClassName={triggerClassName} />;
}
