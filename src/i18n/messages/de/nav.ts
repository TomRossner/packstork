import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const nav: Translation<Messages["nav"]> = {
  trips: "Reisen",
  closet: "Kleiderschrank",
  documents: "Dokumente",
  profile: "Profil",
  howItWorks: "So funktioniert's",
  /** The private page with usage numbers, only for whoever runs the app. */
  dashboard: "Dashboard",
  privacy: "Datenschutz",
  terms: "Nutzungsbedingungen",
  tripSections: "Bereiche der Reise",
  overview: "Übersicht",
  map: "Karte",
  weather: "Wetter",
  assistant: "Frag Storbert",
  assistantHint: "Dein KI-Reiseguide",
  schedule: "Zeitplan",
  stays: "Unterkünfte",
  votes: "Abstimmungen",
  money: "Geld",
  tripDocuments: "Dokumente",
  insurance: "Versicherung",
  emergency: "Notfall",
  packing: "Packen",
  todos: "To-dos",
  scrollBack: "Vorherige Tabs zeigen",
  scrollForward: "Weitere Tabs zeigen",
  main: "Hauptnavigation",
  account: "Dein Konto",
  more: "Mehr",
  allTrips: "Alle Reisen",
  groupPlan: "Planen",
  groupEssentials: "Unterwegs",
  groupMoney: "Geld",
  groupPaperwork: "Unterlagen",
};

export default nav;
