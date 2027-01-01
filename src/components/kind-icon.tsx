import {
  type LucideIcon,
} from "lucide-react";
import {
  BedFill,
  BusFill,
  CarFill,
  CircleFill,
  FerryFill,
  FoodFill,
  PaymentsFill,
  PeopleFill,
  PinFill,
  RouteFill,
  ShieldFill,
  TrainFill,
} from "@/components/icons/filled";
import { Plane } from "@/components/icons/planes";
import { ACTIVITY_ICONS, ACTIVITY_KIND_ICONS } from "@/lib/tag-meta";

const ICONS: Record<string, LucideIcon> = {
  FLIGHT: Plane,
  STAY: BedFill,
  ACTIVITY: PinFill,
  ...Object.fromEntries(Object.entries({ ...ACTIVITY_ICONS, ...ACTIVITY_KIND_ICONS }).map(([tag, icon]) => [`ACTIVITY_${tag}`, icon])),
  INSURANCE: ShieldFill,
  FOOD: FoodFill,
  TRANSPORT: CarFill,
  SETTLEMENT: PaymentsFill,
  DINNER: FoodFill,
  TRANSFER: CarFill,
  TRANSIT: TrainFill,
  TRANSPORT_TRAIN: TrainFill,
  TRANSPORT_BUS: BusFill,
  TRANSPORT_FERRY: FerryFill,
  TRANSPORT_CAR: CarFill,
  TRANSPORT_OTHER: RouteFill,
  MEETUP: PeopleFill,
  OTHER: CircleFill,
};

export function KindIcon({ kind, className }: { kind: string; className?: string }) {
  const Icon = ICONS[kind] ?? CircleFill;
  return <Icon className={className ?? "size-4"} aria-hidden />;
}
