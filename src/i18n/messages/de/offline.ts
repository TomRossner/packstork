import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const offline: Translation<Messages["offline"]> = {
  title: "Deine Reisen, offline",
  intro: "Du bist offline. Das ist die auf diesem Gerät gespeicherte Kopie deiner laufenden und kommenden Reisen. Ausgaben kannst du schon jetzt hinzufügen, alles andere wieder mit Verbindung ändern.",
  saved: "Gespeichert {time}",
  back: "Alle Reisen",
  stays: "Unterkünfte",
  documents: "Dokumente",
  travelers: "Reisende",
  nothing: "Auf diesem Gerät sind keine Reisen gespeichert.",
  none: "Keine Dokumente gespeichert.",
  retry: "Erneut versuchen",
  confirmation: "Buchungsnummer: {code}",
  seats: "Sitzplätze: {seats}",
  arrives: "Ankunft {time}",
  checkIn: "Check-in: {name}",
  checkOut: "Check-out: {name}",
  allDay: "Ganztägig",
  expense: {
    add: "Ausgabe hinzufügen",
    hint: "Sie wird auf diesem Gerät gespeichert und zur Reise hinzugefügt, sobald du Packstork mit Verbindung öffnest.",
    title: "Titel",
    amount: "Betrag",
    currency: "Währung",
    date: "Datum",
    category: "Kategorie",
    paidBy: "Bezahlt von",
    sharedBy: "Zu gleichen Teilen zwischen",
    notes: "Notizen",
    save: "Ausgabe speichern",
    cancel: "Abbrechen",
    waiting: "Noch nicht gesendet",
    remove: "Entfernen",
    missing: "Gib einen Titel und einen Betrag ein und wähle mindestens eine Person.",
    notSaved: "Konnte auf diesem Gerät nicht gespeichert werden. Versuche es noch einmal.",
  },
};

export default offline;
