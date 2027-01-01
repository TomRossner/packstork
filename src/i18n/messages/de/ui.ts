import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const ui: Translation<Messages["ui"]> = {
  openEmailLink: "Link aus der E-Mail öffnen",
  smtpNote: " (angezeigt, weil SMTP nicht eingerichtet ist)",
  inviteLinkHint: "Dieser persönliche Link funktioniert nur mit der eingegebenen E-Mail. Du kannst ihn auch selbst teilen.",
  confirmTitle: "Bist du sicher?",
  confirmGeneric: "Wirklich fortfahren?",
  costOptional: "Kosten (optional)",
  currency: "Währung",
  currencySearch: "Währung suchen",
  currencyNone: "Keine passende Währung.",
  decrease: "Weniger",
  increase: "Mehr",
  rateOptional: "Wechselkurs (optional)",
  rateNotNeeded: "Nicht nötig",
  ratePlaceholder: "1 {currency} = ? {base}",
  rateSame: "Beträge in {base} brauchen keine Umrechnung.",
  rateHint: "Wie viele {base} ein {currency} wert ist. Leer lassen, um den Tageskurs zu verwenden.",
  tripCurrency: "Reisewährung",
  dateRange: {
    dates: "Zeitraum",
    date: "Datum",
    placeholder: "Zeitraum wählen",
    placeholderOne: "Datum wählen",
    pickStart: "Ersten Tag wählen",
    pickEnd: "Jetzt den letzten Tag wählen",
    previousMonth: "Vorheriger Monat",
    nextMonth: "Nächster Monat",
    month: "Monat",
    year: "Jahr",
    clear: "Leeren",
    required: "Wähle den Zeitraum.",
    requiredOne: "Wähle ein Datum.",
  },
};

export default ui;
