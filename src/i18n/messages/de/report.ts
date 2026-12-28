import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const report: Translation<Messages["report"]> = {
  title: "Problem melden",
  intro: "Sag uns, was nicht geklappt hat oder was fehlt.",
  what: "Was ist passiert?",
  placeholder: "Was du gemacht hast und was du erwartet hast",
  note: "Wir bekommen auch die Seite, auf der du bist, deinen Browser und deine Sprache. Gib keine Passwörter oder Dokumentnummern an.",
  send: "Senden",
  thanksTitle: "Danke",
  thanks: "Deine Meldung ist angekommen. Wenn du ein Konto hast und wir mehr wissen müssen, schreiben wir an dessen E-Mail-Adresse.",
  errors: {
    empty: "Beschreibe das Problem in ein paar Worten.",
    tooMany: "Du hast in der letzten Stunde mehrere Meldungen geschickt. Versuch es später noch einmal.",
  },
};

export default report;
