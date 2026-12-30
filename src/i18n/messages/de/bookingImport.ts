import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const bookingImport: Translation<Messages["bookingImport"]> = {
  open: "Aus einer Bestätigung ausfüllen",
  openHint: "Füge das PDF, ein Bild oder die E-Mail hinzu. Die Angaben werden ausgefüllt, du prüfst sie nur noch.",
  byHand: "Von Hand ausfüllen",
  file: "Bestätigungen als PDF oder Bild",
  chooseFiles: "Dateien auswählen oder hier ablegen",
  moreFiles: "Weitere Datei hinzufügen",
  fileLimit: "PDFs oder Bilder, je bis 5 MB. Höchstens {count} Dateien.",
  removeFile: "{name} entfernen",
  pasted: "die eingefügte E-Mail",
  paste: "Oder füge die E-Mail ein",
  pastePlaceholder: "Die ganze Bestätigung hier einfügen",
  privacy: "Eine KI liest die Bestätigung und füllt die Angaben aus. Packstork speichert weder Datei noch Text, außer du möchtest die Datei behalten.",
  read: "Auslesen",
  reading: "Wird gelesen…",
  readingOf: "{at} von {of} wird gelesen…",
  wait: "Das kann pro Bestätigung bis zu 45 Sekunden dauern.",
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
  keep: {
    label: {
      one: "Diese Datei unter Dokumente behalten",
      other: "Diese {count} Dateien unter Dokumente behalten",
    },
    hint: "Alle auf der Reise können sie öffnen. Eine Flugbestätigung erscheint ab dem Vortag beim Flug.",
  },
  start: {
    title: "Schon einen Flug oder eine Unterkunft gebucht?",
    body: "Lade die Bestätigungen hoch, und Storbert füllt die Angaben aus.",
    newBody: "Lade die Bestätigungen hoch, und Storbert füllt die Reise und ihre Buchungen aus.",
    open: "Bestätigungen hinzufügen",
    check: "Sie werden hinzugefügt, wenn du die Reise erstellst. Prüfe vorher die Angaben.",
    endMissing: "Deine Buchungen zeigen nur, wann die Reise beginnt. Wähle auch, wann sie endet.",
    unread: "Lies die Bestätigung zuerst aus oder entferne sie.",
    tripName: "{place}, {month}",
  },
  errors: {
    unkept: "Die Buchungen wurden hinzugefügt, aber {names} konnte nicht gespeichert werden. Füge es unter Dokumente hinzu.",
    tooMany: "Du kannst höchstens {count} Dateien auf einmal hinzufügen.",
    skipped: "Hier konnte nichts gelesen werden: {names}",
    empty: "Wähle zuerst eine Datei oder füge die E-Mail ein.",
    failed: "Diese Bestätigung konnte nicht gelesen werden. Versuch es noch einmal oder füll alles von Hand aus.",
    nothing: "Hier wurde keine Buchung gefunden. Prüfe, ob es die ganze Bestätigung ist, oder füll alles von Hand aus.",
    save: "Speichern hat nicht geklappt. Prüfe deine Verbindung und versuch es noch einmal.",
    some: "Einige Buchungen wurden nicht hinzugefügt. Sieh dir die markierten oben an.",
  },
};

export default bookingImport;
