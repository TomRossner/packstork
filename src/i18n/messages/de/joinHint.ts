import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const joinHint: Translation<Messages["joinHint"]> = {
  title: "Willkommen bei {trip}",
  intro: "Ein guter Anfang:",
  scheduleTitle: "Plan ansehen",
  scheduleBody: "Flüge, Unterkünfte und was an jedem Tag ansteht.",
  packingTitle: "Tasche packen",
  packingBody: "Deine eigene Liste, die nur du siehst.",
  moneyTitle: "Ausgaben eintragen",
  moneyBody: "Packstork rechnet aus, wer wem etwas schuldet.",
  close: "Alles klar",
};

export default joinHint;
