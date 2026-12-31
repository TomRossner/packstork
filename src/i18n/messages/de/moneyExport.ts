import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const moneyExport: Translation<Messages["moneyExport"]> = {
  date: "Datum",
  what: "Was",
  category: "Kategorie",
  amount: "Betrag",
  currency: "Währung",
  rate: "Wechselkurs",
  inCurrency: "In {currency}",
  paidBy: "Bezahlt von",
  part: "Anteil: {name}",
  notes: "Notizen",
  total: "Summe",
  traveler: "Reisende",
  balance: "Saldo ({currency}): über null bekommt zurück, unter null schuldet",
  table: "Tabelle",
  from: "Von",
  until: "Bis",
  sheets: {
    expenses: "Ausgaben",
    categories: "Nach Kategorie",
    balances: "Salden",
    budget: "Budget",
  },
};

export default moneyExport;
