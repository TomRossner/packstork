import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const comments: Translation<Messages["comments"]> = {
  title: "Kommentare",
  count: {
    one: "{count} Kommentar",
    other: "{count} Kommentare",
  },
  add: "Kommentieren",
  placeholder: "Schreib einen Kommentar",
  send: "Senden",
  delete: "Kommentar von {name} löschen",
  confirmDelete: "Diesen Kommentar löschen?",
  justNow: "gerade eben",
  errors: {
    empty: "Schreib zuerst etwas.",
    long: "Höchstens {max} Zeichen.",
    gone: "Das ist nicht mehr auf der Reise.",
    deleted: "Diesen Kommentar gibt es nicht mehr.",
    notYours: "Das kann nur löschen, wer es geschrieben hat, oder ein Admin.",
  },
};

export default comments;
