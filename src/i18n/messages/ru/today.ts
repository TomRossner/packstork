import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const today: Translation<Messages["today"]> = {
  title: "Сегодня",
  dayOf: "День {day} из {total}",
  next: "Дальше: {title} в {time}, через {wait}",
  free: "На сегодня ничего не запланировано. Наслаждайтесь свободным днём.",
  allDay: "Весь день",
  now: "Сейчас",
  tonight: "Сегодня ночью",
  nextFlight: "Ваш следующий рейс",
  departsIn: "Вылет через {wait}",
  checkInWith: "Регистрация на сайте {airline}",
  checkInHint: "Онлайн-регистрация обычно уже открыта. Кнопка ведёт на сайт авиакомпании.",
  checkInSoon: "онлайн-регистрация обычно открывается через {wait}",
  checkIn: "Заезд: {name}",
  checkOut: "Выезд: {name}",
  airport: "Аэропорт {code}",
  flight: "Ваш рейс",
  flights: "Ваши рейсы",
  seats: "Места {seats}",
  confirmation: "Номер брони {code}",
  allTickets: "Билеты на все ваши рейсы",
  addTicket: "Добавить билет",
  newTab: "откроется в новой вкладке",
  brightness: "Для сканирования сделайте экран ярче.",
  previousTicket: "Предыдущий билет",
  nextTicket: "Следующий билет",
  zoom: "Увеличить или уменьшить",
  yourTicket: "Ваш билет",
};

export default today;
