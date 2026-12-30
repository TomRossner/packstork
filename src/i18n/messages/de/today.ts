import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const today: Translation<Messages["today"]> = {
  title: "Heute",
  dayOf: "Tag {day} von {total}",
  next: "Als Nächstes: {title} um {time}, in {wait}",
  free: "Heute ist nichts geplant. Genieß den freien Tag.",
  allDay: "Ganztägig",
  now: "Jetzt",
  tonight: "Heute Nacht",
  nextFlight: "Dein nächster Flug",
  departsIn: "Abflug in {wait}",
  checkInWith: "Bei {airline} einchecken",
  checkInHint: "Der Online-Check-in ist meist schon offen. Der Link öffnet die Website der Airline.",
  checkInSoon: "der Online-Check-in öffnet meist in {wait}",
  checkIn: "Check-in: {name}",
  checkOut: "Check-out: {name}",
  airport: "Flughafen {code}",
  flight: "Dein Flug",
  flights: "Deine Flüge",
  seats: "Sitze {seats}",
  confirmation: "Bestätigung {code}",
  allTickets: "Tickets für alle deine Flüge",
  addTicket: "Ticket hinzufügen",
  newTab: "öffnet in neuem Tab",
  brightness: "Stell den Bildschirm zum Scannen heller.",
  previousTicket: "Vorheriges Ticket",
  nextTicket: "Nächstes Ticket",
  zoom: "Vergrößern oder verkleinern",
  yourTicket: "Dein Ticket",
};

export default today;
