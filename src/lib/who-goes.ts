/*
 * Who a stay, activity or plan is for. Nobody named means everyone on the trip, so people who join later
 * are in too. No imports from the app here, so it is unit-tested (who-goes.test.ts).
 */

/** The form field that says the form asked who's going. Forms without it leave that as it is. */
export const WHO_ASKED = "whoAsked";
export const WHO_FIELD = "traveler";

/**
 * Reads who a form's plan is for: the ids to keep (empty for everyone), null when the form didn't ask, or an
 * error when nobody was chosen. Only people on the trip count.
 */
export function readWho(formData: FormData, memberIds: string[]): { who: string[] | null } | { error: "chooseTraveler" } {
  if (!formData.has(WHO_ASKED)) return { who: null };
  const chosen = new Set(formData.getAll(WHO_FIELD).map(String));
  const who = memberIds.filter((id) => chosen.has(id));
  if (who.length === 0) return { error: "chooseTraveler" };
  return { who: who.length === memberIds.length ? [] : who };
}

/** Whether something for these people is for one of `userIds`. */
export const isFor = (people: string[], userIds: string[]) => people.length === 0 || people.some((id) => userIds.includes(id));

/** The database filter for what is for one of these people: named, or for everyone. */
export const forPeople = (userIds: string[]) => ({
  OR: [{ travelers: { none: {} } }, { travelers: { some: { userId: { in: userIds } } } }],
});

export const idsOf = (travelers: { userId: string }[]) => travelers.map((traveler) => traveler.userId);
