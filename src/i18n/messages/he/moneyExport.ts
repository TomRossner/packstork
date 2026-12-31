import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const moneyExport: Translation<Messages["moneyExport"]> = {
  date: "תאריך",
  what: "על מה",
  category: "קטגוריה",
  amount: "סכום",
  currency: "מטבע",
  rate: "שער חליפין",
  inCurrency: "ב-{currency}",
  paidBy: "מי שילם",
  part: "החלק של {name}",
  notes: "הערות",
  total: "סך הכול",
  traveler: "נוסע/ת",
  balance: "יתרה ({currency}): מעל אפס לקבל, מתחת לאפס לשלם",
  table: "טבלה",
  from: "מתאריך",
  until: "עד תאריך",
  sheets: {
    expenses: "הוצאות",
    categories: "לפי קטגוריה",
    balances: "יתרות",
    budget: "תקציב",
  },
};

export default moneyExport;
