import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const comments: Translation<Messages["comments"]> = {
  title: "Комментарии",
  count: {
    one: "{count} комментарий",
    few: "{count} комментария",
    many: "{count} комментариев",
    other: "{count} комментария",
  },
  add: "Добавить комментарий",
  placeholder: "Напишите комментарий",
  send: "Отправить",
  delete: "Удалить комментарий: {name}",
  confirmDelete: "Удалить этот комментарий?",
  justNow: "только что",
  errors: {
    empty: "Сначала напишите что-нибудь.",
    long: "Не больше {max} символов.",
    gone: "Этого больше нет в поездке.",
    deleted: "Этот комментарий уже удалён.",
    notYours: "Удалить может только автор или админ.",
  },
};

export default comments;
