/*
 * Who on a trip has insurance, and for all of it. No imports, so it is unit-tested (insurance-cover.test.ts).
 */

const DAY_MS = 86_400_000;
const day = (date: Date) => Math.floor(date.getTime() / DAY_MS);

export type Cover = {
  /** Nothing that helps when someone falls ill: no policy, or only one for cancelling. */
  none: string[];
  /** A policy that leaves out some of the trip's days. */
  partial: string[];
};

export function insuranceCover(
  memberIds: string[],
  policies: { userId: string; type: string; startDate: Date; endDate: Date }[],
  trip: { startDate: Date; endDate: Date },
): Cover {
  const cover: Cover = { none: [], partial: [] };
  for (const id of memberIds) {
    const mine = policies
      .filter((policy) => policy.userId === id && policy.type !== "CANCEL")
      .sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
    // The first day not covered yet: policies can follow on from each other.
    let next = day(trip.startDate);
    for (const policy of mine) if (day(policy.startDate) <= next) next = Math.max(next, day(policy.endDate) + 1);
    if (mine.length === 0) cover.none.push(id);
    else if (next <= day(trip.endDate)) cover.partial.push(id);
  }
  return cover;
}
