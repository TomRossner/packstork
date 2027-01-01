import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const joinHint: Translation<Messages["joinHint"]> = {
  title: "Te damos la bienvenida a {trip}",
  intro: "Para empezar:",
  scheduleTitle: "Mira el plan",
  scheduleBody: "Vuelos, alojamientos y lo que hay cada día.",
  packingTitle: "Haz tu maleta",
  packingBody: "Tu propia lista, que solo ves tú.",
  moneyTitle: "Añade lo que pagas",
  moneyBody: "Packstork calcula quién debe a quién.",
  close: "Entendido",
};

export default joinHint;
