import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const moneyExport: Translation<Messages["moneyExport"]> = {
  date: "Fecha",
  what: "Concepto",
  category: "Categoría",
  amount: "Importe",
  currency: "Moneda",
  rate: "Tipo de cambio",
  inCurrency: "En {currency}",
  paidBy: "Pagado por",
  part: "Parte de {name}",
  notes: "Notas",
  total: "Total",
  traveler: "Viajero/a",
  balance: "Saldo ({currency}): por encima de cero recibe, por debajo debe",
  table: "Tabla",
  from: "Desde",
  until: "Hasta",
  sheets: {
    expenses: "Gastos",
    categories: "Por categoría",
    balances: "Saldos",
    budget: "Presupuesto",
  },
};

export default moneyExport;
