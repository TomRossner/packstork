import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const offlineExpenses: Translation<Messages["offlineExpenses"]> = {
  sent: {
    one: "Расходы, добавленные офлайн, теперь в поездке: {count}.",
    few: "Расходы, добавленные офлайн, теперь в поездке: {count}.",
    many: "Расходы, добавленные офлайн, теперь в поездке: {count}.",
    other: "Расходы, добавленные офлайн, теперь в поездке: {count}.",
  },
  failed: "Не добавлено: {title} ({amount})",
  discard: "Убрать",
  dismiss: "Закрыть",
  errors: {
    unreadable: "Часть данных не удалось прочитать. Добавьте расход заново в поездке.",
    notOnTrip: "Вы больше не участвуете в этой поездке.",
  },
};

export default offlineExpenses;
