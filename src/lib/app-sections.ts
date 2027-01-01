/** The parts of the app whose visits are counted. Which trip was open is not recorded. */
export const APP_SECTIONS = [
  "trips", "newTrip", "planner", "plan", "closet", "documents", "profile", "guide", "premium",
  "trip", "trip:schedule", "trip:map", "trip:stays", "trip:assistant", "trip:weather", "trip:packing",
  "trip:todos", "trip:money", "trip:documents", "trip:insurance", "trip:votes", "trip:emergency",
] as const;
export type AppSection = (typeof APP_SECTIONS)[number];

export const isAppSection = (value: unknown): value is AppSection => (APP_SECTIONS as readonly unknown[]).includes(value);

/** The part of the app an address belongs to, or null. */
export function sectionOf(pathname: string): AppSection | null {
  const [first, second, third] = pathname.split("/").filter(Boolean);
  if (first === "how-it-works") return "guide";
  if (first !== "trips") return isAppSection(first) ? first : null;
  if (!second) return "trips";
  if (second === "new") return "newTrip";
  if (second === "plan") return third ? "plan" : "planner";
  if (!third) return "trip";
  const section = `trip:${third}`;
  return isAppSection(section) ? section : null;
}
