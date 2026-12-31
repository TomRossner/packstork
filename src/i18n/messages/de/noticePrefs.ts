import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const noticePrefs: Translation<Messages["noticePrefs"]> = {
  title: "Benachrichtigungen",
  hint: "Wähle, worüber du informiert wirst. Einladungen bekommst du immer.",
  save: "Benachrichtigungen speichern",
  saved: "Gespeichert",
  groups: {
    legend: "Informiere mich über",
    plans: {
      title: "Pläne und Buchungen",
      hint: "Änderungen an Zeitplan, Unterkünften, Flügen, Dokumenten und Versicherung.",
    },
    money: {
      title: "Geld",
      hint: "Neue Ausgaben, Zahlungen und wer gemeinsam abrechnet.",
    },
    votes: {
      title: "Abstimmungen und Kommentare",
      hint: "Abstimmungen in der Gruppe und über Reisepläne sowie Kommentare.",
    },
    people: {
      title: "Reisende",
      hint: "Wer dazukommt, hinzugefügt wird oder die Reise verlässt.",
    },
    reminders: {
      title: "Erinnerungen für dich",
      hint: "Deine Aufgaben, Check-in, Änderungen deiner Flüge durch die Airline, Dinge zum Mitbringen und Geld, das du schuldest.",
    },
  },
  alerts: {
    legend: "Meldungen auf Handy und Computer",
    now: {
      title: "Sofort",
      hint: "Eine Meldung, sobald etwas passiert.",
    },
    daily: {
      title: "Einmal am Tag",
      hint: "Eine Meldung gegen 18:00 Uhr mit allem Neuen. Erinnerungen und Einladungen kommen weiterhin sofort.",
    },
  },
  mute: {
    title: "Stummgeschaltete Reisen",
    hint: "Von einer stummgeschalteten Reise bekommst du keine Neuigkeiten. Erinnerungen für dich kommen trotzdem.",
  },
};

export default noticePrefs;
