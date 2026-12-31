/** The device cache holding the offline copy of a traveler's trips. public/sw.js and offline.html use the same names. */
export const OFFLINE_CACHE = "duffle-offline";
export const OFFLINE_DATA_URL = "/offline-data/trips.json";
/** Document files kept with the offline copy, at most this many bytes in all. */
export const OFFLINE_FILES_BUDGET = 30 * 1024 * 1024;
/** How often the copy is refreshed while the app is open. */
export const OFFLINE_REFRESH_MS = 15 * 60 * 1000;

/** Expenses written down on the offline page, waiting to be sent. */
export const OFFLINE_EXPENSES_URL = "/offline-data/expenses.json";

/** One expense as the offline page saves it, and as /api/offline/expenses takes it. */
export type OfflineExpense = {
  id: string;
  tripId: string;
  title: string;
  amount: string;
  currency: string;
  date: string;
  category: string;
  paidById: string;
  participantIds: string[];
  notes: string;
};

export async function clearOfflineCopy() {
  if (typeof caches === "undefined") return;
  await caches.delete(OFFLINE_CACHE);
}

/** Wipes the trips and documents but keeps expenses that were never sent, for when the sign-in ran out. */
export async function clearOfflineTrips() {
  if (typeof caches === "undefined" || !(await caches.has(OFFLINE_CACHE))) return;
  const cache = await caches.open(OFFLINE_CACHE);
  if (!(await cache.match(OFFLINE_EXPENSES_URL))) return clearOfflineCopy();
  for (const request of await cache.keys()) if (new URL(request.url).pathname !== OFFLINE_EXPENSES_URL) await cache.delete(request);
}

/** This person's expenses waiting on the device. Another person's are none of theirs. */
export async function readOfflineExpenses(userId: string): Promise<OfflineExpense[]> {
  if (typeof caches === "undefined" || !(await caches.has(OFFLINE_CACHE))) return [];
  const saved = await (await caches.open(OFFLINE_CACHE)).match(OFFLINE_EXPENSES_URL);
  const data = (await saved?.json().catch(() => null)) as { userId: string; items: OfflineExpense[] } | null | undefined;
  return data?.userId === userId && Array.isArray(data.items) ? data.items : [];
}

/** Takes one out: it was sent, or isn't wanted any more. */
export async function removeOfflineExpense(userId: string, id: string) {
  const items = (await readOfflineExpenses(userId)).filter((item) => item.id !== id);
  const cache = await caches.open(OFFLINE_CACHE);
  if (items.length === 0) await cache.delete(OFFLINE_EXPENSES_URL);
  else await cache.put(OFFLINE_EXPENSES_URL, new Response(JSON.stringify({ userId, items }), { headers: { "Content-Type": "application/json" } }));
}
