import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const premium: Translation<Messages["premium"]> = {
  title: "Premium",
  intro: "Alles, was ihr zum gemeinsamen Planen und Reisen braucht, ist kostenlos. Mit Premium bekommst du mehr Hilfe von Storbert und der KI.",
  free: "Kostenlos",
  premium: "Premium",
  month: {
    title: "Diesen Monat",
    resets: "Deine Kontingente beginnen am {date} neu.",
    ends: "Dein Premium endet am {date}.",
    used: "{used} von {limit} genutzt",
  },
  uses: {
    places: "Orte, die Storbert plant",
    questions: "Fragen an Storbert",
    reads: "Von der KI gelesene Dateien und Fotos",
  },
  compare: {
    title: "Kostenlos und Premium",
    hint: "Nur wer fragt, nutzt sein Kontingent. Sonst braucht niemand auf der Reise Premium.",
    each: "Jeden Monat",
    rest: "Reisen, Mitreisende, Geld, Dokumente, Packen, Abstimmungen, Offline-Nutzung und Erinnerungen",
    included: "Enthalten",
    places: "Jeder Ort, den Storbert plant, zählt einmal. Orte und Fragen ohne Antwort bekommst du zurück.",
  },
  notForSale: "Premium gibt es noch nicht zu kaufen.",
  left: {
    places: {
      one: "Du kannst diesen Monat noch {count} Ort planen.",
      other: "Du kannst diesen Monat noch {count} Orte planen.",
    },
    questions: {
      one: "Du kannst diesen Monat noch {count} Frage stellen.",
      other: "Du kannst diesen Monat noch {count} Fragen stellen.",
    },
  },
  seeLimits: "Deine Kontingente ansehen",
  errors: {
    places: "Du hast alle Orte für diesen Monat verplant. Am {date} bekommst du neue.",
    questions: "Du hast alle Fragen an Storbert für diesen Monat gestellt. Am {date} bekommst du neue.",
    fewerPlaces: {
      one: "Dieser Plan hat {asked} Orte, und du hast diesen Monat noch {count} übrig. Wähle weniger oder öffne Premium in deinem Kontomenü.",
      other: "Dieser Plan hat {asked} Orte, und du hast diesen Monat noch {count} übrig. Wähle weniger oder öffne Premium in deinem Kontomenü.",
    },
  },
};

export default premium;
