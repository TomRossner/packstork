import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const search: Translation<Messages["search"]> = {
  open: "Поиск",
  title: "Поиск по поездке",
  placeholder: "Номер брони, план, документ…",
  clear: "Очистить поиск",
  hint: "Здесь можно найти всё о поездке: номера брони, планы, жильё, документы, расходы, задачи, комментарии и ваши вещи.",
  loading: "Поездка загружается…",
  failed: "Не удалось загрузить поездку. Проверьте подключение.",
  noMatch: "В этой поездке ничего не найдено по запросу «{query}».",
  count: {
    one: "{count} результат",
    few: "{count} результата",
    many: "{count} результатов",
    other: "{count} результатов",
  },
  more: "Это первые {count}. Введите больше, чтобы уточнить поиск.",
  comment: "{name}: комментарий к «{title}»",
  fields: {
    code: "Номер брони",
    seats: "Места",
    notes: "Заметки",
    who: "Участники",
    address: "Адрес",
    phone: "Телефон",
    number: "Номер",
    options: "Варианты",
  },
};

export default search;
