/*
 * Travelers without an account: children, or a friend who won't sign up. Each is a user tied to one trip
 * (`guestTripId`) with no way to sign in, so costs, seats and bags count them like anyone else.
 */

export const GUEST_LIMITS = { name: 60, perTrip: 20 };

/** Takes the email's place, which every user needs. Nothing is ever sent to it, and nobody can sign up with it. */
export const guestEmail = (id: string) => `guest-${id}@users.invalid`;

type Guest = { guestTripId: string | null; guestPayerId: string | null; guestAddedById: string | null };

/** Admins manage every guest; anyone else the ones they added or pay for. */
export function canManageGuest(viewer: { id: string; admin: boolean }, guest: Guest) {
  if (!guest.guestTripId) return false;
  return viewer.admin || guest.guestAddedById === viewer.id || guest.guestPayerId === viewer.id;
}

/**
 * Puts one share into another: what a guest owed on an expense that also has a share of the person they turned
 * out to be. Works in hundredths, so the shares still add up to the expense.
 */
export function mergeShare(into: { amount: number | null; percent: number | null }, from: { amount: number | null; percent: number | null }) {
  const add = (a: number | null, b: number | null) => (a == null && b == null ? null : Math.round(((a ?? 0) + (b ?? 0)) * 100) / 100);
  return { amount: add(into.amount, from.amount), percent: add(into.percent, from.percent) };
}
