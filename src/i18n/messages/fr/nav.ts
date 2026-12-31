import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const nav: Translation<Messages["nav"]> = {
  trips: "Voyages",
  closet: "Garde-robe",
  documents: "Documents",
  profile: "Profil",
  howItWorks: "Comment ça marche",
  /** The private page with usage numbers, only for whoever runs the app. */
  dashboard: "Tableau de bord",
  privacy: "Confidentialité",
  terms: "Conditions",
  tripSections: "Sections du voyage",
  overview: "Accueil du voyage",
  map: "Carte",
  weather: "Météo",
  assistant: "Demander à Storbert",
  assistantHint: "Votre guide de voyage IA",
  schedule: "Programme",
  stays: "Hébergements",
  votes: "Votes",
  money: "Argent",
  tripDocuments: "Documents",
  insurance: "Assurance",
  emergency: "Urgences",
  packing: "Bagages",
  todos: "À faire",
  scrollBack: "Onglets précédents",
  scrollForward: "Plus d'onglets",
  main: "Navigation principale",
  account: "Votre compte",
  more: "Plus",
  allTrips: "Tous les voyages",
  groupPlan: "Planifier",
  groupEssentials: "L'essentiel",
  groupMoney: "Argent",
  groupPaperwork: "Papiers",
};

export default nav;
