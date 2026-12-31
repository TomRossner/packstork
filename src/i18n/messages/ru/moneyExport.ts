import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const moneyExport: Translation<Messages["moneyExport"]> = {
  date: "Дата",
  what: "Что",
  category: "Категория",
  amount: "Сумма",
  currency: "Валюта",
  rate: "Курс",
  inCurrency: "В {currency}",
  paidBy: "Кто платил",
  part: "Доля: {name}",
  notes: "Заметки",
  total: "Итого",
  traveler: "Путешественник",
  balance: "Баланс ({currency}): выше нуля — получит, ниже — должен",
  table: "Таблица",
  from: "С",
  until: "По",
  sheets: {
    expenses: "Расходы",
    categories: "По категориям",
    balances: "Балансы",
    budget: "Бюджет",
  },
};

export default moneyExport;
