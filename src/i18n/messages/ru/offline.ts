import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const offline: Translation<Messages["offline"]> = {
  title: "Ваши поездки офлайн",
  intro: "Нет подключения. Это копия текущих и ближайших поездок, сохранённая на устройстве. Расходы можно добавлять уже сейчас, а остальное изменить, когда подключение вернётся.",
  saved: "Сохранено {time}",
  back: "Все поездки",
  stays: "Жильё",
  documents: "Документы",
  travelers: "Путешественники",
  nothing: "На этом устройстве нет сохранённых поездок.",
  none: "Документы не сохранены.",
  retry: "Повторить",
  confirmation: "Номер брони: {code}",
  seats: "Места: {seats}",
  arrives: "прибытие в {time}",
  checkIn: "Заезд: {name}",
  checkOut: "Выезд: {name}",
  allDay: "Весь день",
  expense: {
    add: "Добавить расход",
    hint: "Он сохранится на устройстве и добавится в поездку, когда вы откроете Packstork с подключением.",
    title: "Название",
    amount: "Сумма",
    currency: "Валюта",
    date: "Дата",
    category: "Категория",
    paidBy: "Кто платил",
    sharedBy: "Поровну между",
    notes: "Заметки",
    save: "Сохранить расход",
    cancel: "Отмена",
    waiting: "Ждут отправки",
    remove: "Убрать",
    missing: "Укажите название и сумму и выберите хотя бы одного человека.",
    notSaved: "Не удалось сохранить на устройстве. Попробуйте ещё раз.",
  },
};

export default offline;
