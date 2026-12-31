import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const moneyExport: Translation<Messages["moneyExport"]> = {
  date: "Date",
  what: "Quoi",
  category: "Catégorie",
  amount: "Montant",
  currency: "Devise",
  rate: "Taux de change",
  inCurrency: "En {currency}",
  paidBy: "Payé par",
  part: "Part de {name}",
  notes: "Notes",
  total: "Total",
  traveler: "Voyageur",
  balance: "Solde ({currency}) : reçoit au-dessus de zéro, doit en dessous",
  table: "Tableau",
  from: "Du",
  until: "Au",
  sheets: {
    expenses: "Dépenses",
    categories: "Par catégorie",
    balances: "Soldes",
    budget: "Budget",
  },
};

export default moneyExport;
