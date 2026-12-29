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
  RouteFill,
  ShieldFill,
  TicketFill,
  TrainFill,
} from "@/components/icons/filled";
import { Plane } from "@/components/icons/planes";

const ICONS: Record<string, LucideIcon> = {
  FLIGHT: Plane,
  STAY: BedFill,
  ACTIVITY: TicketFill,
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
