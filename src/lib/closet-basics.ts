import type { ClosetActivityTag, ClothingSlot, ConditionTag } from "./constants.ts";

type Basic = {
  id: string;
  slot: ClothingSlot;
  /** The outdoor °C it's comfortable in, or null when that doesn't matter. */
  temps: [number, number] | null;
  conditions?: ConditionTag[];
  activities?: ClosetActivityTag[];
};

/** Common travel clothes to tick off instead of photographing. Their names are in the closet messages, by id. */
export const CLOSET_BASICS = [
  {
    group: "tops",
    items: [
      { id: "tshirt", slot: "TSHIRT", temps: [18, 35], conditions: ["SUN"], activities: ["CITY", "EVERYDAY"] },
      { id: "tankTop", slot: "TOP", temps: [23, 40], conditions: ["SUN"], activities: ["BEACH", "EVERYDAY"] },
      { id: "longSleeve", slot: "LONG_SLEEVE", temps: [12, 22], activities: ["CITY", "EVERYDAY"] },
      { id: "shirt", slot: "TOP", temps: [15, 28], activities: ["CITY", "DINNER"] },
      { id: "sweater", slot: "SWEATER", temps: [5, 17], conditions: ["COLD"], activities: ["CITY", "EVERYDAY"] },
      { id: "hoodie", slot: "SWEATSHIRT", temps: [8, 19], activities: ["FLIGHT", "EVERYDAY"] },
      { id: "dress", slot: "TOP", temps: [20, 36], conditions: ["SUN"], activities: ["CITY", "DINNER"] },
    ],
  },
  {
    group: "bottoms",
    items: [
      { id: "jeans", slot: "JEANS", temps: [5, 24], activities: ["CITY", "FLIGHT", "EVERYDAY"] },
      { id: "trousers", slot: "BOTTOM", temps: [10, 27], activities: ["CITY", "DINNER"] },
      { id: "shorts", slot: "SHORTS", temps: [20, 38], conditions: ["SUN"], activities: ["CITY", "BEACH", "EVERYDAY"] },
      { id: "skirt", slot: "BOTTOM", temps: [18, 34], conditions: ["SUN"], activities: ["CITY", "DINNER"] },
      { id: "leggings", slot: "BOTTOM", temps: [5, 22], activities: ["SPORT", "FLIGHT", "EVERYDAY"] },
    ],
  },
  {
    group: "layers",
    items: [
      { id: "rainJacket", slot: "RAIN_JACKET", temps: [5, 20], conditions: ["RAIN", "WIND"], activities: ["HIKE", "CITY"] },
      { id: "lightJacket", slot: "OUTER", temps: [10, 18], conditions: ["WIND"], activities: ["CITY", "EVERYDAY"] },
      { id: "fleece", slot: "FLEECE", temps: [0, 15], conditions: ["COLD"], activities: ["HIKE", "EVERYDAY"] },
      { id: "downJacket", slot: "DOWN_JACKET", temps: [-15, 6], conditions: ["COLD", "SNOW"], activities: ["HIKE", "CITY"] },
      { id: "coat", slot: "OUTER", temps: [-8, 10], conditions: ["COLD", "WIND"], activities: ["CITY", "DINNER"] },
    ],
  },
  {
    group: "active",
    items: [
      { id: "sportsTop", slot: "TSHIRT", temps: [12, 32], activities: ["SPORT", "HIKE"] },
      { id: "sportsShorts", slot: "RUNNING_SHORTS", temps: [15, 35], activities: ["SPORT"] },
      { id: "joggers", slot: "JOGGING_PANTS", temps: [5, 20], activities: ["SPORT", "FLIGHT", "EVERYDAY"] },
      { id: "hikingPants", slot: "HIKING_PANTS", temps: [5, 25], conditions: ["WIND"], activities: ["HIKE"] },
      { id: "thermals", slot: "BASE_LAYER", temps: [-15, 8], conditions: ["COLD", "SNOW"], activities: ["HIKE", "SPORT"] },
      { id: "swimwear", slot: "SWIM", temps: [22, 40], conditions: ["SUN"], activities: ["BEACH"] },
    ],
  },
  {
    group: "shoes",
    items: [
      { id: "sneakers", slot: "SHOES", temps: [5, 32], activities: ["CITY", "FLIGHT", "EVERYDAY"] },
      { id: "hikingBoots", slot: "SHOES", temps: [-5, 25], conditions: ["RAIN", "SNOW", "COLD"], activities: ["HIKE"] },
      { id: "sandals", slot: "SHOES", temps: [22, 40], conditions: ["SUN"], activities: ["BEACH", "EVERYDAY"] },
      { id: "dressShoes", slot: "SHOES", temps: [5, 30], activities: ["DINNER"] },
      { id: "socks", slot: "SOCKS", temps: [5, 32], activities: ["CITY", "EVERYDAY"] },
      { id: "warmSocks", slot: "SOCKS_THICK", temps: [-15, 12], conditions: ["COLD", "SNOW"], activities: ["HIKE"] },
    ],
  },
  {
    group: "extras",
    items: [
      { id: "smartOutfit", slot: "FORMAL", temps: null, activities: ["DINNER"] },
      { id: "sunHat", slot: "ACCESSORY", temps: null, conditions: ["SUN"], activities: ["BEACH", "HIKE"] },
      { id: "sunglasses", slot: "ACCESSORY", temps: null, conditions: ["SUN"], activities: ["BEACH", "CITY"] },
      { id: "warmHat", slot: "ACCESSORY", temps: [-20, 8], conditions: ["COLD", "SNOW"] },
      { id: "gloves", slot: "ACCESSORY", temps: [-20, 6], conditions: ["COLD", "SNOW"] },
      { id: "scarf", slot: "ACCESSORY", temps: [-15, 10], conditions: ["COLD", "WIND"] },
    ],
  },
] as const satisfies readonly { group: string; items: readonly Basic[] }[];

export type ClosetBasic = Basic;
