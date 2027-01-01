/*
 * What kind of sport, event, outing or beach day an activity is. A kind is saved beside its tag, as in
 * ["SPORT", "SPORT_SKI"]; a tag alone is the general one, for anything not listed here.
 */
import { ACTIVITY_TAGS } from "./constants.ts";

type Tag = (typeof ACTIVITY_TAGS)[number];

export const ACTIVITY_KINDS = {
  SPORT: [
    "SPORT_SKI",
    "SPORT_SNOWBOARD",
    "SPORT_SNOWSHOE",
    "SPORT_ICE_SKATE",
    "SPORT_SWIM",
    "SPORT_SURF",
    "SPORT_KAYAK",
    "SPORT_RUN",
    "SPORT_BIKE",
    "SPORT_GYM",
    "SPORT_SOCCER",
    "SPORT_BASKETBALL",
    "SPORT_TENNIS",
    "SPORT_GOLF",
  ],
  EVENT: ["EVENT_CONCERT", "EVENT_MATCH", "EVENT_THEATER", "EVENT_MOVIE", "EVENT_FESTIVAL"],
  CITY: ["CITY_MUSEUM", "CITY_SIGHT", "CITY_SHOPPING", "CITY_TOUR", "CITY_PARK"],
  BEACH: ["BEACH_DIVING", "BEACH_BOAT"],
} as const;

export type TagWithKinds = keyof typeof ACTIVITY_KINDS;
export type ActivityKind = (typeof ACTIVITY_KINDS)[TagWithKinds][number];

export const ALL_ACTIVITY_KINDS = Object.values(ACTIVITY_KINDS).flat() as ActivityKind[];

/** Kinds someone does in the water, so swimwear is worth packing. */
const IN_WATER: readonly string[] = ["SPORT_SWIM", "SPORT_SURF", "SPORT_KAYAK", "BEACH_DIVING", "BEACH_BOAT"];

export const kindsOf = (tag: string): readonly ActivityKind[] => (Object.hasOwn(ACTIVITY_KINDS, tag) ? ACTIVITY_KINDS[tag as TagWithKinds] : []);

export const isActivityKind = (tag: string): tag is ActivityKind => (ALL_ACTIVITY_KINDS as string[]).includes(tag);

/** The tag a kind belongs to: SPORT for SPORT_SKI. A tag is its own. */
export const tagOfKind = (tag: string) => (isActivityKind(tag) ? (tag.slice(0, tag.indexOf("_")) as TagWithKinds) : tag);

/** Only known tags, each once with at most one kind right after it, whoever sent them. */
export function cleanActivityTags(raw: readonly string[], max: number = ACTIVITY_TAGS.length): string[] {
  const tags = [...new Set(raw.map(tagOfKind))].filter((tag) => (ACTIVITY_TAGS as readonly string[]).includes(tag)).slice(0, max) as Tag[];
  return tags.flatMap((tag) => {
    const kind = raw.find((one) => isActivityKind(one) && tagOfKind(one) === tag);
    return kind ? [tag, kind] : [tag];
  });
}

/** What to show: a tag's kind in its place, when it has one. */
export function shownActivityTags(tags: readonly string[]) {
  return tags.filter((tag) => !isActivityKind(tag)).map((tag) => tags.find((one) => isActivityKind(one) && tagOfKind(one) === tag) ?? tag);
}

export const needsSwimwear = (tags: readonly string[]) => tags.includes("BEACH") || tags.some((tag) => IN_WATER.includes(tag));
