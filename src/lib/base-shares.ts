/*
 * Everyone's part of an expense in the trip's currency. No imports, so it is unit-tested (base-shares.test.ts).
 */

/**
 * Each share converted and rounded to cents, so that together they are exactly what the expense came to.
 * Rounded one by one they can miss it by a cent or two, and then payments don't match what someone is owed;
 * those cents go to the shares that rounding changed the most.
 */
export function sharesInBase(expense: {
  amountInBase: unknown;
  fxRate: unknown;
  shares: { userId: string; amount: unknown }[];
}): Map<string, number> {
  const parts = expense.shares.map((share) => {
    const exact = Number(share.amount) * Number(expense.fxRate) * 100;
    return { userId: share.userId, exact, cents: Math.round(exact + 1e-7) };
  });
  const missing = Math.round(Number(expense.amountInBase) * 100) - parts.reduce((sum, part) => sum + part.cents, 0);
  // More than rounding can explain: shares that never added up, which no cent will fix.
  if (missing !== 0 && Math.abs(missing) <= parts.length) {
    const step = Math.sign(missing);
    const lost = (part: (typeof parts)[number]) => Math.round((part.exact - part.cents) * step * 1e6);
    const order = [...parts].sort((a, b) => lost(b) - lost(a) || (a.userId < b.userId ? -1 : 1));
    for (const part of order.slice(0, Math.abs(missing))) part.cents += step;
  }
  const byUser = new Map<string, number>();
  for (const part of parts) byUser.set(part.userId, ((byUser.get(part.userId) ?? 0) * 100 + part.cents) / 100);
  return byUser;
}
