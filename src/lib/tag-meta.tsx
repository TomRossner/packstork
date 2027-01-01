import {
  Snowflake,
  Wind,
  type LucideIcon,
} from "lucide-react";
import {
  BasketballFill,
  BeachFill,
  BikeFill,
  CastleFill,
  CityFill,
  DiamondFill,
  DivingFill,
  DumbbellFill,
  FoodFill,
  GlassesFill,
  GolfFill,
  HikeFill,
  HomeFill,
  IceSkateFill,
  JacketFill,
  KayakFill,
  MovieFill,
  MuseumFill,
  MusicFill,
  ParkFill,
  PartyFill,
  PoolFill,
  RainFill,
  RunFill,
  SailingFill,
  ShirtFill,
  ShoeFill,
  ShoppingFill,
  SkiFill,
  SnowFill,
  SnowboardFill,
  SnowshoeFill,
  SoccerFill,
  SocksFill,
  StadiumFill,
  SunFill,
  SurfFill,
  SwimFill,
  TennisFill,
  TheaterFill,
  TicketFill,
  TourFill,
  TrophyFill,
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
import { isActivityKind, shownActivityTags, tagOfKind, type ActivityKind } from "@/lib/activity-tags";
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
  SPORT: TrophyFill,
  BEACH: BeachFill,
  CITY: CityFill,
  DINNER: FoodFill,
  FLIGHT: Plane,
  EVERYDAY: HomeFill,
};

/** The kinds within a tag. They take the tag's color. */
export const ACTIVITY_KIND_ICONS: Record<ActivityKind, LucideIcon> = {
  SPORT_SKI: SkiFill,
  SPORT_SNOWBOARD: SnowboardFill,
  SPORT_SNOWSHOE: SnowshoeFill,
  SPORT_ICE_SKATE: IceSkateFill,
  SPORT_SWIM: PoolFill,
  SPORT_SURF: SurfFill,
  SPORT_KAYAK: KayakFill,
  SPORT_RUN: RunFill,
  SPORT_BIKE: BikeFill,
  SPORT_GYM: DumbbellFill,
  SPORT_SOCCER: SoccerFill,
  SPORT_BASKETBALL: BasketballFill,
  SPORT_TENNIS: TennisFill,
  SPORT_GOLF: GolfFill,
  EVENT_CONCERT: MusicFill,
  EVENT_MATCH: StadiumFill,
  EVENT_THEATER: TheaterFill,
  EVENT_MOVIE: MovieFill,
  EVENT_FESTIVAL: PartyFill,
  CITY_MUSEUM: MuseumFill,
  CITY_SIGHT: CastleFill,
  CITY_SHOPPING: ShoppingFill,
  CITY_TOUR: TourFill,
  CITY_PARK: ParkFill,
  BEACH_DIVING: DivingFill,
  BEACH_BOAT: SailingFill,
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

/** The tags to show on an activity, each as its kind when it has one: skiing rather than sport. */
export function activityLabels(tags: string[]) {
  return shownActivityTags(tags).filter((tag): tag is ActivityTag | ActivityKind => isActivityTag(tag) || isActivityKind(tag));
}

export function activityColor(tag: ActivityTag | ActivityKind) {
  return ACTIVITY_COLORS[tagOfKind(tag) as ActivityTag];
}

/** How an activity looks on a card: the KindIcon kind and color of its first tag, or a plain pin without one. */
export function activityLook(tags: string[]) {
  const [tag] = activityLabels(tags);
  return tag ? { kind: `ACTIVITY_${tag}`, tone: activityColor(tag) } : { kind: "ACTIVITY", tone: "tone-teal" };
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

/** `general` names a tag among its kinds: "Other sport". */
export function ActivityTagLabel({ tag, general = false, iconClassName = "size-4" }: { tag: ActivityTag | ActivityKind; general?: boolean; iconClassName?: string }) {
  const Icon = isActivityKind(tag) ? ACTIVITY_KIND_ICONS[tag] : ACTIVITY_ICONS[tag];
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon className={iconClassName} aria-hidden />
      <LabelText group="activityTags" id={general ? `${tag}_ANY` : tag} fallback={titleCase(tag)} />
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
