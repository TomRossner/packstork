/** The part of the address that says what a search result points at: "?show=stay-<id>". */
export const SHOW_PARAM = "show";

/** What can be pointed at, and the trip page it's on. */
const PAGES = {
  destination: "map",
  activity: "schedule",
  plan: "schedule",
  flight: "schedule",
  transport: "schedule",
  stay: "stays",
  poll: "votes",
  expense: "money",
  budget: "money",
  document: "documents",
  attachment: "documents",
  policy: "insurance",
  embassy: "emergency",
  item: "packing",
  shared: "packing",
  task: "todos",
} as const;

export type FoundKind = keyof typeof PAGES;
export type FoundPage = (typeof PAGES)[FoundKind];
export type FoundKey = `${FoundKind}-${string}`;

export const foundPage = (kind: FoundKind): FoundPage => PAGES[kind];

export function foundHref(tripId: string, kind: FoundKind, id: string, extra?: Record<string, string>) {
  return `/trips/${tripId}/${PAGES[kind]}?${new URLSearchParams({ ...extra, [SHOW_PARAM]: `${kind}-${id}` })}`;
}

const FLASH_MS = 3000;

/** Scrolls to a row or card, opening what it's folded in, and lights it up for a few seconds. False when it isn't there. */
export function reveal(key: FoundKey) {
  const element = document.querySelector<HTMLElement>(`[data-found="${CSS.escape(key)}"]`);
  if (!element) return false;
  for (let fold = element.closest("details"); fold; fold = fold.parentElement?.closest("details") ?? null) fold.open = true;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  element.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
  element.removeAttribute("data-flash");
  // Restart the highlight if the same row is picked again while it's still lit.
  void element.offsetWidth;
  element.setAttribute("data-flash", "");
  window.clearTimeout(Number(element.dataset.flashTimer));
  element.dataset.flashTimer = String(window.setTimeout(() => element.removeAttribute("data-flash"), FLASH_MS));
  return true;
}
