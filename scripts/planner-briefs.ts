import type { TripBrief } from "../src/lib/planner.ts";

/*
 * Trips to run through the planner before and after changing it (scripts/test-planner.mts). Each stands for
 * a kind of traveler, and most hold something that is easy to get wrong: small children, a fixed date, a
 * tight budget, no place, a long flight, a train instead of a plane. Keep their ids, so results compare.
 */

const DAY_MS = 86_400_000;
const iso = (date: Date) => date.toISOString().slice(0, 10);
export const plusDays = (day: string, count: number) => iso(new Date(Date.parse(`${day}T00:00:00Z`) + count * DAY_MS));

/** The next time a month and day come round, at least `ahead` days from now, so every brief stays in season. */
export function nextOn(month: number, day: number, today: string, ahead = 30) {
  const year = Number(today.slice(0, 4));
  const at = (y: number) => iso(new Date(Date.UTC(y, month - 1, day)));
  const soonest = plusDays(today, ahead);
  return [at(year), at(year + 1), at(year + 2)].find((date) => date >= soonest)!;
}

export type TestBrief = { id: string; about: string; locale?: "en" | "he" | "de"; brief: TripBrief };

export function testBriefs(today: string): TestBrief[] {
  const exact = (month: number, day: number, nights: number) => {
    const start = nextOn(month, day, today);
    return { kind: "exact" as const, start, end: plusDays(start, nights) };
  };
  const any = { stay: "any", car: "maybe" } as const;
  const concert = exact(6, 11, 3);
  const wedding = exact(9, 3, 4);
  const beach = nextOn(6, 1, today);
  return [
    {
      id: "ski-toddlers",
      about: "Ski week with children aged 1 and 3: fares, cots and lift distance",
      brief: { origin: "Tel Aviv", adults: 2, childAges: [1, 3], dates: exact(2, 7, 7), places: ["Bansko"], purpose: "ski", budget: { kind: "tiers", currency: "EUR" }, ...any, wants: ["skiPass", "gearRental", "kidsLessons", "childcare", "sledging", "babyGear"] },
    },
    {
      id: "ski-region",
      about: "A region, not a town, on a budget per person with small children",
      brief: { origin: "Tel Aviv", adults: 2, childAges: [1, 3], dates: { kind: "flexible", earliest: nextOn(3, 1, today), latest: plusDays(nextOn(3, 1, today), 30), minNights: 7, maxNights: 7 }, places: ["French Alps"], purpose: "ski", budget: { kind: "perPerson", amount: 6000, currency: "ILS" }, ...any, wants: ["skiPass", "gearRental", "kidsLessons", "childcare", "nonSkiers", "babyGear"] },
    },
    {
      id: "ski-lessons",
      about: "Ski week where the note asks for lessons and rental",
      brief: { origin: "London", adults: 4, childAges: [], dates: exact(1, 23, 7), places: ["Val Thorens"], purpose: "ski", budget: { kind: "total", amount: 7000, currency: "EUR" }, stay: "chalet", car: "no", note: "Two of us are beginners and need group lessons and ski rental." },
    },
    {
      id: "city-weekend",
      about: "Short nonstop city break with a budget per person",
      brief: { origin: "London", adults: 2, childAges: [], dates: exact(3, 12, 3), places: ["Lisbon"], purpose: "city", budget: { kind: "perPerson", amount: 500, currency: "GBP" }, stay: "hotel", car: "no", maxStops: 0, wants: ["transitPass", "foodTour", "breakfast"] },
    },
    {
      id: "beach-flexible",
      about: "Two places and flexible dates",
      brief: { origin: "Berlin", adults: 2, childAges: [], dates: { kind: "flexible", earliest: beach, latest: plusDays(beach, 24), minNights: 7, maxNights: 10 }, places: ["Crete", "Mallorca"], purpose: "beach", budget: { kind: "tiers", currency: "EUR" }, ...any },
    },
    {
      id: "road-trip",
      about: "Several stays in a row with a car",
      brief: { origin: "Paris", adults: 4, childAges: [], dates: exact(5, 15, 8), places: ["Scottish Highlands"], purpose: "nature", budget: { kind: "tiers", currency: "EUR" }, stay: "any", car: "yes", note: "We want to see Skye and Glencoe, and drive three hours a day at most." },
    },
    {
      id: "event-concert",
      about: "A fixed evening the trip must include",
      brief: { origin: "Tel Aviv", adults: 3, childAges: [], dates: concert, places: ["Barcelona"], purpose: "event", event: { name: "Concert at Palau Sant Jordi", date: plusDays(concert.start, 1) }, budget: { kind: "tiers", currency: "USD" }, stay: "hotel", car: "no" },
    },
    {
      id: "family-school-holiday",
      about: "Family of four on one total budget",
      brief: { origin: "Manchester", adults: 2, childAges: [6, 9], dates: exact(4, 5, 6), places: ["Rome"], purpose: "family", budget: { kind: "total", amount: 3200, currency: "GBP" }, stay: "apartment", car: "no", maxStops: 1 },
    },
    {
      id: "no-place",
      about: "No place given, only hints",
      brief: { origin: "Tel Aviv", adults: 2, childAges: [], dates: exact(5, 6, 5), places: [], placeHints: "By the sea, good food, a flight under four hours, quiet", purpose: "other", budget: { kind: "perPerson", amount: 900, currency: "USD" }, ...any },
    },
    {
      id: "tight-budget",
      about: "Students on very little money",
      brief: { origin: "Warsaw", adults: 2, childAges: [], dates: exact(4, 20, 4), places: ["Budapest"], purpose: "city", budget: { kind: "perPerson", amount: 220, currency: "EUR" }, stay: "hostel", car: "no" },
    },
    {
      id: "long-haul",
      about: "Long flight and more than one city",
      brief: { origin: "New York", adults: 2, childAges: [], dates: exact(4, 8, 12), places: ["Tokyo and Kyoto"], purpose: "city", budget: { kind: "tiers", currency: "USD" }, stay: "hotel", car: "no", maxStops: 1 },
    },
    {
      id: "wedding-group",
      about: "Eight people going to a wedding, planned in Hebrew",
      locale: "he",
      brief: { origin: "Tel Aviv", adults: 6, childAges: [4, 11], dates: wedding, places: ["Florence"], purpose: "gathering", event: { name: "Wedding in Chianti", date: plusDays(wedding.start, 2) }, budget: { kind: "tiers", currency: "EUR" }, stay: "apartment", car: "yes" },
    },
    {
      id: "trek-huts",
      about: "Hut-to-hut route in season: a night in each hut, walking days, and links to the huts",
      brief: { origin: "Tel Aviv", adults: 2, childAges: [], dates: exact(7, 10, 10), places: ["Alta Via 1"], purpose: "trek", trek: { sleep: "huts", room: "any", level: "moderate", hours: 6 }, budget: { kind: "tiers", currency: "EUR" }, stay: "any", car: "no", wants: ["halfBoard"] },
    },
    {
      id: "trek-camping",
      about: "Camping trek: the camping rules, gas on arrival, and shorter days",
      brief: { origin: "London", adults: 2, childAges: [], dates: exact(8, 14, 7), places: ["Swedish Lapland"], purpose: "trek", trek: { sleep: "camping", level: "moderate", hours: 6 }, budget: { kind: "perPerson", amount: 1200, currency: "GBP" }, stay: "any", car: "no", wants: ["campingGear", "checkedBags"] },
    },
    {
      id: "train-weekend",
      about: "Close enough for the train, planned in German",
      locale: "de",
      brief: { origin: "Munich", adults: 1, childAges: [], dates: exact(3, 19, 2), places: ["Salzburg"], purpose: "city", budget: { kind: "total", amount: 450, currency: "EUR" }, stay: "hotel", car: "no", note: "By train, please, no flights." },
    },
  ];
}
