/*
 * Packing lists saved from someone's bags, to use on another trip. No imports from the app here, so it is
 * unit-tested (saved-packing.test.ts).
 */
import { foldText } from "./text-search.ts";

export const MAX_SAVED_LISTS = 50;
const MAX_QUANTITY = 99;

type Packable = { name: string; quantity: number; closetItemId: string | null };

const nameKey = (name: string) => foldText(name).replace(/\s+/g, " ").trim();

/** Whether two names read the same, whatever the capitals, accents or spaces. */
export const sameName = (a: string, b: string) => nameKey(a) === nameKey(b);

/** Two pieces from the closet are the same when they're the same piece; anything else goes by its name. */
const sameItem = (a: Omit<Packable, "quantity">, b: Omit<Packable, "quantity">) =>
  a.closetItemId && b.closetItemId ? a.closetItemId === b.closetItemId : sameName(a.name, b.name);

/** One line per thing: socks split over two bags become one line with both amounts. */
export function mergeItems<T extends Packable>(items: T[]): T[] {
  const merged: T[] = [];
  for (const item of items) {
    const index = merged.findIndex((other) => sameItem(other, item));
    if (index < 0) merged.push(item);
    else merged[index] = { ...merged[index], quantity: Math.min(MAX_QUANTITY, merged[index].quantity + item.quantity) };
  }
  return merged;
}

/** What a saved list adds to bags that already hold `packed`: only what isn't in there yet. */
export const itemsToAdd = <T extends Packable>(list: T[], packed: Omit<Packable, "quantity">[]) =>
  mergeItems(list).filter((item) => !packed.some((other) => sameItem(item, other)));
