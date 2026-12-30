import {
  Snowflake,
  Wind,
  type LucideIcon,
} from "lucide-react";
import {
  BeachFill,
  CityFill,
  DiamondFill,
  DumbbellFill,
  FoodFill,
  GlassesFill,
  HikeFill,
  HomeFill,
  JacketFill,
  RainFill,
  ShirtFill,
  ShoeFill,
  SnowFill,
  SocksFill,
  SunFill,
  SwimFill,
  TicketFill,
  TrousersFill,
} from "@/components/icons/filled";
import { Plane } from "@/components/icons/planes";
import {
  CLOTHING_SLOTS,
  CONDITION_TAGS,
  slotFamily,
  type ActivityTag,
  type ClothingSlot,
  type ConditionTag,
  type SlotFamily,
} from "@/lib/constants";
import { LabelText } from "@/components/label-text";

export const WEATHER_ICONS: Record<ConditionTag, LucideIcon> = {
  RAIN: RainFill,
  SUN: SunFill,
  COLD: Snowflake,
  SNOW: SnowFill,
  WIND: Wind,
};

export const WEATHER_COLORS: Record<ConditionTag, string> = {
  RAIN: "tone-blue",
  SUN: "tone-amber",
  COLD: "tone-cyan",
  SNOW: "tone-sky",
  WIND: "tone-slate",
};

export const ACTIVITY_ICONS: Record<ActivityTag, LucideIcon> = {
  EVENT: TicketFill,
  HIKE: HikeFill,
  SPORT: DumbbellFill,
  BEACH: BeachFill,
  CITY: CityFill,
  DINNER: FoodFill,
  FLIGHT: Plane,
  EVERYDAY: HomeFill,
};

export const ACTIVITY_COLORS: Record<ActivityTag, string> = {
  EVENT: "tone-fuchsia",
  HIKE: "tone-green",
  SPORT: "tone-lime",
  BEACH: "tone-orange",
  CITY: "tone-indigo",
  DINNER: "tone-rose",
  FLIGHT: "tone-sky",
  EVERYDAY: "tone-yellow",
};

const FAMILY_COLORS: Record<SlotFamily, string> = {
  TOP: "tone-sky",
  BOTTOM: "tone-indigo",
  OUTER: "tone-violet",
  SHOES: "tone-amber",
  SOCKS: "tone-stone",
  SWIM: "tone-teal",
  FORMAL: "tone-fuchsia",
  ACCESSORY: "tone-orange",
};

export function slotColor(slot: string) {
  const family = slotFamily(slot);
  return family ? FAMILY_COLORS[family] : "tone-muted";
}

const FAMILY_ICONS: Record<SlotFamily, (props: { className?: string }) => React.ReactNode> = {
  TOP: ShirtFill,
  BOTTOM: TrousersFill,
  OUTER: JacketFill,
  SHOES: ShoeFill,
  SOCKS: SocksFill,
  SWIM: SwimFill,
  FORMAL: DiamondFill,
  ACCESSORY: GlassesFill,
};

/** How an activity looks on a card: the KindIcon kind and color of its first tag, or a plain pin without one. */
export function activityLook(tags: string[]) {
  const tag = tags.find(isActivityTag);
  return tag ? { kind: `ACTIVITY_${tag}`, tone: ACTIVITY_COLORS[tag] } : { kind: "ACTIVITY", tone: "tone-teal" };
}

export function titleCase(value: string) {
  return value.charAt(0) + value.slice(1).toLowerCase();
}

export function isActivityTag(tag: string): tag is ActivityTag {
  return Object.hasOwn(ACTIVITY_COLORS, tag);
}

export function isConditionTag(tag: string): tag is ConditionTag {
  return (CONDITION_TAGS as readonly string[]).includes(tag);
}

export function isClothingSlot(slot: string): slot is ClothingSlot {
  return (CLOTHING_SLOTS as readonly string[]).includes(slot);
}

export function ClothingSlotIcon({ slot, className = "size-4" }: { slot: string; className?: string }) {
  const family = slotFamily(slot);
  if (!family) return null;
  const Icon = FAMILY_ICONS[family];
  return <Icon className={className} />;
}

export function ActivityTagLabel({ tag, iconClassName = "size-4" }: { tag: ActivityTag; iconClassName?: string }) {
  const Icon = ACTIVITY_ICONS[tag];
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon className={iconClassName} aria-hidden />
      <LabelText group="activityTags" id={tag} fallback={titleCase(tag)} />
    </span>
  );
}

export function WeatherTagLabel({ tag, iconClassName = "size-4" }: { tag: ConditionTag; iconClassName?: string }) {
  const Icon = WEATHER_ICONS[tag];
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon className={iconClassName} aria-hidden />
      <LabelText group="conditionTags" id={tag} fallback={titleCase(tag)} />
    </span>
  );
}
