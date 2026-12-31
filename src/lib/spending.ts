/*
 * What the trip cost by category, next to its budget. Kept free of `@/` imports, so it is unit-tested (spending.test.ts).
 */

const roundMoney = (value: number) => Math.round(value * 100) / 100;

/** What was spent in each category, in the trip's currency, most first. */
export function categoryTotals(expenses: { category: string; amountInBase: unknown }[]) {
  const totals = new Map<string, number>();
  for (const { category, amountInBase } of expenses) {
    if (category !== "SETTLEMENT") totals.set(category, (totals.get(category) ?? 0) + Number(amountInBase));
  }
  return [...totals].map(([category, amount]) => ({ category, amount: roundMoney(amount) })).sort((a, b) => b.amount - a.amount);
}

/** Every budget table added up in the trip's currency, and the currencies left out for want of a rate. */
export function budgetTotal(tables: { currency: string; rows: { amount: unknown }[] }[], base: string, rates: Record<string, number | null>) {
  let total = 0;
  const missing = new Set<string>();
  for (const table of tables) {
    const rate = table.currency === base ? 1 : rates[table.currency];
    if (rate == null) missing.add(table.currency);
    else total += table.rows.reduce((sum, row) => sum + Number(row.amount), 0) * rate;
  }
  return { total: roundMoney(total), missing: [...missing] };
}
