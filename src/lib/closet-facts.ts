import {
  CLOSET_ACTIVITY_TAGS,
  CLOTHING_SLOTS,
  CONDITION_TAGS,
  type ClosetActivityTag,
  type ClothingSlot,
  type ConditionTag,
} from "./constants.ts";

/*
 * Tidying what the AI read in photos of clothes. No database or AI here, so it is unit-tested (closet-facts.test.ts).
 */

export type ClosetFacts = {
  name: string | null;
  description: string | null;
  slot: ClothingSlot | null;
  tempMin: number | null;
  tempMax: number | null;
  conditions: ConditionTag[];
  activities: ClosetActivityTag[];
  goreTex: boolean;
  driFit: boolean;
};

export type RawFacts = {
  name: string | null;
  description: string | null;
  slot: string | null;
  tempMin: number | null;
  tempMax: number | null;
  conditions: string[];
  activities: string[];
  goreTex: boolean;
  driFit: boolean;
};

function cleanText(value: string | null, max: number) {
  const text = value?.replace(/\s+/g, " ").trim() ?? "";
  return text ? text.slice(0, max) : null;
}

function cleanTemp(value: number | null) {
  return value != null && Number.isFinite(value) ? Math.max(-50, Math.min(50, Math.round(value))) : null;
}

export function cleanFacts(raw: RawFacts): ClosetFacts {
  let tempMin = cleanTemp(raw.tempMin);
  let tempMax = cleanTemp(raw.tempMax);
  if (tempMin != null && tempMax != null && tempMax < tempMin) [tempMin, tempMax] = [tempMax, tempMin];
  return {
    name: cleanText(raw.name, 80),
    description: cleanText(raw.description, 300),
    slot: (CLOTHING_SLOTS as readonly string[]).includes(raw.slot ?? "") ? (raw.slot as ClothingSlot) : null,
    tempMin,
    tempMax,
    conditions: CONDITION_TAGS.filter((tag) => raw.conditions.includes(tag)),
    activities: CLOSET_ACTIVITY_TAGS.filter((tag) => raw.activities.includes(tag)),
    goreTex: raw.goreTex,
    driFit: raw.driFit,
  };
}

/** Items sent to be saved together, so their pictures fit in one request. */
export const ITEMS_PER_SAVE = 10;
/** Items taken from one photo. */
export const MAX_PER_PHOTO = 30;

/** Where an item is in its photo, as fractions of the photo's width and height. */
export type Box = { left: number; top: number; right: number; bottom: number };
/** A piece of clothing found in a photo of several. */
export type FoundClothing = Omit<ClosetFacts, "name" | "slot"> & {
  name: string;
  slot: ClothingSlot;
  quantity: number;
  /** Null when it can't be cut out on its own. */
  box: Box | null;
};
export type RawClothing = RawFacts & { quantity: number; box: number[] | null };

/** From the AI's [top, left, bottom, right] on a scale of 0 to 1000. */
function cleanBox(raw: number[] | null): Box | null {
  if (!raw || raw.length !== 4 || !raw.every((value) => Number.isFinite(value) && value >= 0 && value <= 1000)) return null;
  const [top, left, bottom, right] = raw.map((value) => value / 1000);
  // Too thin to make a picture of.
  return bottom - top < 0.03 || right - left < 0.03 ? null : { left, top, right, bottom };
}

const area = (box: Box) => (box.right - box.left) * (box.bottom - box.top);
/** How much of a box another one covers, from 0 to 1. */
function covered(box: Box, other: Box) {
  const width = Math.min(box.right, other.right) - Math.max(box.left, other.left);
  const height = Math.min(box.bottom, other.bottom) - Math.max(box.top, other.top);
  return width <= 0 || height <= 0 ? 0 : (width * height) / area(box);
}
/** A cut-out with this much of something else in it shows the wrong thing. */
const MAX_COVERED = 0.35;

/** The items worth showing from one photo, each with a box only if it lies clear of the others. */
export function cleanClothing(raw: RawClothing[]): FoundClothing[] {
  const items = raw.flatMap((one) => {
    const { name, slot, ...facts } = cleanFacts(one);
    if (!name || !slot) return [];
    const quantity = Number.isFinite(one.quantity) ? Math.max(1, Math.min(99, Math.round(one.quantity))) : 1;
    return [{ ...facts, name, slot, quantity, box: cleanBox(one.box) }];
  });
  return items.slice(0, MAX_PER_PHOTO).map((item) => ({
    ...item,
    box: item.box && items.some((other) => other !== item && other.box && covered(item.box!, other.box) > MAX_COVERED) ? null : item.box,
  }));
}

/** Tells whether two items are the same piece, by type and name. */
export const clothingKey = (item: { name: string; slot: string }) => `${item.slot}|${item.name.replace(/\s+/g, " ").trim().toLowerCase()}`;
