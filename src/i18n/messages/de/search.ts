import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const search: Translation<Messages["search"]> = {
  open: "Suchen",
  title: "Reise durchsuchen",
  placeholder: "Buchungsnummer, Plan, Dokument …",
  clear: "Suche löschen",
  hint: "Finde alles auf dieser Reise: Buchungsnummern, Pläne, Unterkünfte, Dokumente, Ausgaben, Aufgaben, Kommentare und was du einpackst.",
  loading: "Reise wird geladen …",
  failed: "Die Reise konnte nicht geladen werden. Prüfe deine Verbindung.",
  noMatch: "Nichts auf dieser Reise passt zu „{query}“.",
  count: {
    one: "{count} Ergebnis",
    other: "{count} Ergebnisse",
  },
  more: "Das sind die ersten {count}. Tippe mehr ein, um die Suche einzugrenzen.",
  comment: "Kommentar von {name} zu {title}",
  fields: {
    code: "Buchungsnummer",
    seats: "Sitzplätze",
    notes: "Notizen",
    who: "Reisende",
    address: "Adresse",
    phone: "Telefon",
    number: "Nummer",
    options: "Optionen",
  },
};

export default search;
