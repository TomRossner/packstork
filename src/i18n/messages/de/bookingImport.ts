import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const bookingImport: Translation<Messages["bookingImport"]> = {
  open: "Aus einer Bestätigung ausfüllen",
  openHint: "Füge das PDF, ein Bild oder die E-Mail hinzu. Die Angaben werden ausgefüllt, du prüfst sie nur noch.",
  byHand: "Von Hand ausfüllen",
  file: "Bestätigung als PDF oder Bild",
  paste: "Oder füge die E-Mail ein",
  pastePlaceholder: "Die ganze Bestätigung hier einfügen",
  privacy: "Eine KI liest die Bestätigung und füllt die Angaben aus. Packstork speichert weder Datei noch Text.",
  read: "Auslesen",
  reading: "Wird gelesen…",
  wait: "Das kann bis zu 45 Sekunden dauern.",
  found: {
    one: "{count} Buchung gefunden",
    other: "{count} Buchungen gefunden",
  },
  check: "Prüfe die Angaben, bevor du sie hinzufügst.",
  choose: "{name} hinzufügen",
  done: "Fertig",
  missing: "Es fehlen Angaben. Ergänze sie, um das hinzuzufügen.",
  already: "Das ist in dieser Reise schon gebucht.",
  outside: "Diese Daten liegen außerhalb der Reise.",
  replace: "Die Idee {idea} ersetzen",
  add: {
    one: "{count} Buchung hinzufügen",
    other: "{count} Buchungen hinzufügen",
  },
  adding: "Wird hinzugefügt…",
  added: "Hinzugefügt",
  again: "Weitere Bestätigung lesen",
  errors: {
    empty: "Wähle zuerst eine Datei oder füge die E-Mail ein.",
    failed: "Diese Bestätigung konnte nicht gelesen werden. Versuch es noch einmal oder füll alles von Hand aus.",
    nothing: "Hier wurde keine Buchung gefunden. Prüfe, ob es die ganze Bestätigung ist, oder füll alles von Hand aus.",
    save: "Speichern hat nicht geklappt. Prüfe deine Verbindung und versuch es noch einmal.",
    some: "Einige Buchungen wurden nicht hinzugefügt. Sieh dir die markierten oben an.",
  },
};

export default bookingImport;
