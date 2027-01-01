/*
 * What an uploaded file turns out to be, and where in the app that kind of file belongs. Every reader says what
 * it was given, so a hotel booking dropped on the Insurance page isn't taken for a policy.
 */

export const FILE_KINDS = ["INSURANCE", "RECEIPT", "FLIGHT", "STAY", "TRANSPORT", "IDENTITY", "TICKET", "OTHER"] as const;
export type FileKind = (typeof FILE_KINDS)[number];

export const FILE_PLACES = ["booking", "insurance", "expense", "identity", "document"] as const;
/** Where a file can go: the schedule and stays, Insurance, Money, a person's own documents, or the trip's. */
export type FilePlace = (typeof FILE_PLACES)[number];

const PLACES: Record<FileKind, FilePlace> = {
  INSURANCE: "insurance",
  RECEIPT: "expense",
  FLIGHT: "booking",
  STAY: "booking",
  TRANSPORT: "booking",
  IDENTITY: "identity",
  TICKET: "document",
  OTHER: "document",
};

export function placeOf(kind: FileKind): FilePlace {
  return PLACES[kind];
}

/**
 * What a file looks like when it doesn't belong where it was added, or null when it does or nobody can tell.
 * `found` is whether the place's own reader got something useful out of it, like an expense's amount.
 */
export function misfit(place: FilePlace, kind: FileKind | null | undefined, found = false): FileKind | null {
  if (!kind || placeOf(kind) === place) return null;
  switch (place) {
    // Anything saved here counts as cover, so only a policy passes.
    case "insurance":
      return kind;
    // "Other" is one of its types, for a vaccination card or a student ID.
    case "identity":
      return kind === "OTHER" ? null : kind;
    // A booking or ticket with a price is a fine source for an expense.
    case "expense":
      return kind === "IDENTITY" || kind === "INSURANCE" || !found ? kind : null;
    case "booking":
      return found ? null : kind;
    // Any file may be kept here. These two are worth a question: one is private, the other counts as cover.
    case "document":
      return kind === "IDENTITY" || kind === "INSURANCE" ? kind : null;
  }
}

/** The type a file gets under the trip's documents. */
export function tripDocumentKind(kind: FileKind) {
  const kinds = { INSURANCE: "INSURANCE", FLIGHT: "TICKET", TICKET: "TICKET", STAY: "BOOKING", TRANSPORT: "BOOKING", IDENTITY: "PASSPORT", RECEIPT: "OTHER", OTHER: "OTHER" } as const;
  return kinds[kind];
}

/** For a reader's instructions: how to say what the file is. */
export const FILE_KIND_RULE = `what the file itself is, whatever it was sent as. Judge by what it's for, not by words that only appear in it: a hotel booking that mentions insurance is still a STAY.
  - INSURANCE: an insurance policy, certificate of insurance, or confirmation that insurance was bought.
  - RECEIPT: a receipt, bill or invoice for something paid, such as a meal, shopping, fuel or a taxi.
  - FLIGHT: a flight booking, e-ticket, itinerary or boarding pass.
  - STAY: a booking of a hotel, apartment, campsite or other place to sleep.
  - TRANSPORT: a booking or ticket for a train, bus, ferry, rental car or transfer.
  - IDENTITY: a passport, identity card, residence permit, driving license, visa or travel authorization.
  - TICKET: a ticket or reservation for something else, such as a museum, show, tour, ski pass or restaurant.
  - OTHER: anything else.
  Use null when you can't tell.`;
