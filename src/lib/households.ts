/*
 * Who settles up together: couples and families put together on a trip (HouseholdMember), and guests with whoever
 * pays for them. Expenses keep each person's own share; only balances and payments are added up.
 */

/** Items by key, in order of first appearance. Map.groupBy is missing from phones a few years old. */
export function groupBy<T>(items: Iterable<T>, keyOf: (item: T) => string) {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const key = keyOf(item);
    const group = groups.get(key);
    if (group) group.push(item);
    else groups.set(key, [item]);
  }
  return groups;
}

/** From each person to whoever stands for them in balances and payments. Someone who isn't in it stands for themselves. */
export type Settlers = ReadonlyMap<string, string>;

export const settlerOf = (settlers: Settlers, userId: string) => settlers.get(userId) ?? userId;

/**
 * Who stands for whom. The viewer stands for their own household, so their page says "you"; any other household
 * is named by someone who can sign in, always the same one.
 */
export function buildSettlers({
  payers,
  households,
  accounts,
  viewerId,
}: {
  /** Guests someone pays for, with that person. */
  payers: ReadonlyMap<string, string>;
  households: { userId: string; householdId: string }[];
  /** Everyone with an account who is on the trip now. */
  accounts: ReadonlySet<string>;
  viewerId: string;
}): Settlers {
  // A guest goes wherever the person paying for them goes.
  const groups = groupBy(households.filter(({ userId }) => !payers.has(userId)), (row) => row.householdId);
  const settlers = new Map<string, string>();
  for (const rows of groups.values()) {
    const members = rows.map((row) => row.userId).sort();
    const lead = members.includes(viewerId) ? viewerId : (members.find((id) => accounts.has(id)) ?? members[0]);
    for (const id of members) if (id !== lead) settlers.set(id, lead);
  }
  for (const [guestId, payerId] of payers) settlers.set(guestId, settlers.get(payerId) ?? payerId);
  return settlers;
}

/** The balances with everyone who settles together added up. */
export function foldBalances(rows: { userId: string; net: number }[], settlers: Settlers) {
  const nets = new Map<string, number>();
  for (const row of rows) {
    const userId = settlerOf(settlers, row.userId);
    nets.set(userId, (nets.get(userId) ?? 0) + row.net);
  }
  return [...nets.entries()].map(([userId, net]) => ({ userId, net: Math.round(net * 100) / 100 }));
}

/** One person and everyone they stand for. */
export function settlesWith(userId: string, settlers: Settlers) {
  return [userId, ...[...settlers].filter(([, settlerId]) => settlerId === userId).map(([id]) => id)];
}

/** Total cents over `parts`, the first ones taking the odd cents. */
function divide(cents: number, parts: number) {
  const base = Math.floor(cents / parts);
  return Array.from({ length: parts }, (_, index) => base + (index < cents - base * parts ? 1 : 0));
}

/**
 * An amount split equally: per person, or with `settlers` per household, whose share is then split between those of
 * its members who are in. The shares always add up to the amount.
 */
export function equalShares(amount: number, participantIds: string[], settlers: Settlers = new Map()) {
  const groups = groupBy(participantIds, (id) => settlerOf(settlers, id));
  const perGroup = divide(Math.round(amount * 100), groups.size);
  const cents = new Map([...groups.values()].flatMap((ids, index) => divide(perGroup[index], ids.length).map((part, at) => [ids[at], part] as const)));
  return participantIds.map((userId) => ({ userId, amount: cents.get(userId)! / 100 }));
}

/** Something open between the viewer and one other household on a trip: above zero is coming to the viewer. */
export type OpenItem = { tripId: string; currency: string; amount: number; people: string[] };

function addUp(items: OpenItem[]) {
  const totals = new Map<string, number>();
  for (const { currency, amount } of items) totals.set(currency, Math.round(((totals.get(currency) ?? 0) + amount) * 100) / 100);
  return [...totals].map(([currency, amount]) => ({ currency, amount })).filter(({ amount }) => Math.abs(amount) > 0.009);
}

/**
 * Open items of several trips, one entry per household on the other side. Amounts in the same currency are set off
 * against each other; different currencies stay apart, since rates move.
 */
export function acrossTrips(items: OpenItem[]) {
  const groups = groupBy(items, (item) => [...item.people].sort().join(" "));
  return { totals: addUp(items), entries: [...groups.values()].map((group) => ({ people: group[0].people, items: group, totals: addUp(group) })) };
}
