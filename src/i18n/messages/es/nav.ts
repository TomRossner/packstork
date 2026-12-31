import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const nav: Translation<Messages["nav"]> = {
  trips: "Viajes",
  closet: "Armario",
  documents: "Documentos",
  profile: "Perfil",
  howItWorks: "Cómo funciona",
  /** The private page with usage numbers, only for whoever runs the app. */
  dashboard: "Panel de control",
  privacy: "Privacidad",
  terms: "Términos",
  tripSections: "Secciones del viaje",
  overview: "Inicio del viaje",
  map: "Mapa",
  weather: "Tiempo",
  assistant: "Pregunta a Storbert",
  assistantHint: "Tu guía de viaje con IA",
  schedule: "Agenda",
  stays: "Alojamiento",
  votes: "Votaciones",
  money: "Dinero",
  tripDocuments: "Documentos",
  insurance: "Seguro",
  emergency: "Emergencias",
  packing: "Equipaje",
  todos: "Pendientes",
  scrollBack: "Ver pestañas anteriores",
  scrollForward: "Ver más pestañas",
  main: "Navegación principal",
  account: "Tu cuenta",
  more: "Más",
  allTrips: "Todos los viajes",
  groupPlan: "Planear",
  groupEssentials: "Lo esencial",
  groupMoney: "Dinero",
  groupPaperwork: "Papeles",
};

export default nav;
