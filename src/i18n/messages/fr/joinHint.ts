import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const joinHint: Translation<Messages["joinHint"]> = {
  title: "Bienvenue dans {trip}",
  intro: "Pour bien commencer :",
  scheduleTitle: "Voir le programme",
  scheduleBody: "Les vols, les hébergements et ce qui est prévu chaque jour.",
  packingTitle: "Préparer vos bagages",
  packingBody: "Votre propre liste, visible par vous uniquement.",
  moneyTitle: "Ajouter vos dépenses",
  moneyBody: "Packstork calcule qui doit combien à qui.",
  close: "Compris",
};

export default joinHint;
