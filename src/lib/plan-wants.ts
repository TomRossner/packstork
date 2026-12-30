/*
 * What a traveler can tick in the trip planner's brief: extras for the kind of trip (lessons, gear, childcare),
 * each planned as its own priced line, and facilities the stay or flights should have. The ids are stored in
 * briefs and plans, so rename none. Their labels are in the planner messages, under `wants`.
 */

type Want = { /** What the planner is told it means. */ ask: string; /** Offered only when children are going. */ children?: true };

export const EXTRAS = {
  skiPass: { ask: "ski passes for the days they ski" },
  gearRental: { ask: "rental of skis or a snowboard, boots and helmets" },
  lessons: { ask: "ski or snowboard lessons for adults" },
  kidsLessons: { ask: "ski school for the children, at the ages the school takes", children: true },
  childcare: { ask: "a nursery, crèche or childcare for children too young to join in", children: true },
  sledging: { ask: "sledging or snow tubing" },
  nonSkiers: { ask: "something to do for people who don't ski" },
  eventTicket: { ask: "tickets to the event, from its official seller" },
  premiumSeats: { ask: "better seats or a VIP ticket, instead of the standard one" },
  lateRide: { ask: "a ride back to the stay after the event ends" },
  transitPass: { ask: "a public transport or city pass" },
  museums: { ask: "tickets to the main museums and sights" },
  guidedTour: { ask: "a guided tour" },
  foodTour: { ask: "a food tour, tasting or cooking class" },
  dayTrip: { ask: "a day trip out of town" },
  show: { ask: "a show, concert or match" },
  beachGear: { ask: "sunbeds and an umbrella on the beach" },
  waterSports: { ask: "water sports, such as surfing, kayaking or paddleboarding" },
  diving: { ask: "diving or snorkeling" },
  boatTrip: { ask: "a boat trip" },
  guidedHike: { ask: "a guided hike" },
  halfBoard: { ask: "half board (dinner and breakfast) at each hut" },
  luggageTransfer: { ask: "luggage carried between the stops by van or mule, so they walk with a day pack" },
  mountainGuide: { ask: "a certified mountain guide for the trek" },
  bikeRental: { ask: "bike rental" },
  campingGear: { ask: "camping or hiking gear rental" },
  parkPermits: { ask: "park entry and any permits" },
  wildlife: { ask: "wildlife watching" },
  themePark: { ask: "tickets to a theme park, water park or zoo" },
  kidsClub: { ask: "a kids' club or activities for the children", children: true },
  babysitter: { ask: "a babysitter for an evening", children: true },
  groupDinner: { ask: "a restaurant booking for the whole group" },
  groupRide: { ask: "a minibus or shared ride for the whole group" },
  hairMakeup: { ask: "hair and make-up for the day" },
  spa: { ask: "spa or thermal baths" },
} as const satisfies Record<string, Want>;

export const FACILITIES = {
  breakfast: { ask: "breakfast included in the stay" },
  pool: { ask: "a pool at the stay" },
  kitchen: { ask: "a kitchen at the stay" },
  parking: { ask: "parking at the stay" },
  babyGear: { ask: "a cot or high chair at the stay, and child seats in any car or transfer", children: true },
  stepFree: { ask: "step-free access: a lift or ground floor, and rides that take a wheelchair or stroller" },
  pets: { ask: "a stay and transport that take a pet" },
  checkedBags: { ask: "a checked bag for each person in the flight price" },
} as const satisfies Record<string, Want>;

export type ExtraId = keyof typeof EXTRAS;
export type FacilityId = keyof typeof FACILITIES;
export type WantId = ExtraId | FacilityId;

const ALL: Record<WantId, Want> = { ...EXTRAS, ...FACILITIES };
export const WANT_IDS = Object.keys(ALL) as [WantId, ...WantId[]];
export const isFacility = (id: WantId): id is FacilityId => id in FACILITIES;
export const wantMeaning = (id: WantId) => ALL[id].ask;

type Purpose = "ski" | "event" | "city" | "beach" | "nature" | "trek" | "family" | "gathering" | "other";

/** The extras offered for each kind of trip, most wanted first. */
const BY_PURPOSE: Record<Purpose, ExtraId[]> = {
  ski: ["skiPass", "gearRental", "lessons", "kidsLessons", "childcare", "sledging", "nonSkiers", "spa"],
  event: ["eventTicket", "premiumSeats", "lateRide", "transitPass", "guidedTour", "foodTour", "babysitter"],
  city: ["transitPass", "museums", "guidedTour", "foodTour", "show", "dayTrip", "bikeRental", "babysitter"],
  beach: ["beachGear", "waterSports", "diving", "boatTrip", "kidsClub", "dayTrip", "spa"],
  nature: ["parkPermits", "guidedHike", "bikeRental", "campingGear", "wildlife", "boatTrip", "spa"],
  trek: ["halfBoard", "luggageTransfer", "mountainGuide", "campingGear", "parkPermits"],
  family: ["themePark", "museums", "kidsClub", "babysitter", "dayTrip", "boatTrip", "transitPass"],
  gathering: ["groupDinner", "groupRide", "hairMakeup", "babysitter", "guidedTour", "dayTrip", "spa"],
  other: ["transitPass", "guidedTour", "museums", "foodTour", "dayTrip", "boatTrip", "spa"],
};

/** Ticked to begin with: what most people on that kind of trip need. Also what a brief from before the options gets. */
const USUAL: Record<Purpose, ExtraId[]> = {
  ski: ["skiPass", "gearRental"],
  event: ["eventTicket"],
  city: ["transitPass"],
  beach: [],
  nature: ["parkPermits"],
  trek: ["halfBoard"],
  family: [],
  gathering: [],
  other: [],
};

export const usualWants = (purpose: Purpose): WantId[] => USUAL[purpose];
/** Facilities that mean something on a trek: no pool or lift in a mountain hut. */
const ON_A_TREK: FacilityId[] = ["parking", "pets", "checkedBags"];

/** `camping`: a trek with no huts, so nobody cooks for them. */
export const extrasFor = (purpose: Purpose, withChildren: boolean, camping = false) =>
  BY_PURPOSE[purpose].filter((id) => (withChildren || !ALL[id].children) && !(camping && id === "halfBoard"));
export const facilitiesFor = (purpose: Purpose, withChildren: boolean) =>
  (Object.keys(FACILITIES) as FacilityId[]).filter((id) => (withChildren || !ALL[id].children) && (purpose !== "trek" || ON_A_TREK.includes(id)));

/** The ticked ids that belong to this trip: unknown ones, and children's ones with no children, are dropped. */
export function cleanWants(ids: string[], purpose: Purpose, withChildren: boolean, camping = false): WantId[] {
  const offered: string[] = [...extrasFor(purpose, withChildren, camping), ...facilitiesFor(purpose, withChildren)];
  return offered.filter((id) => ids.includes(id)) as WantId[];
}
