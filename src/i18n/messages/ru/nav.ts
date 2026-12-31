import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const nav: Translation<Messages["nav"]> = {
  trips: "Поездки",
  closet: "Гардероб",
  documents: "Документы",
  profile: "Профиль",
  howItWorks: "Как это работает",
  /** The private page with usage numbers, only for whoever runs the app. */
  dashboard: "Панель управления",
  privacy: "Конфиденциальность",
  terms: "Условия",
  tripSections: "Разделы поездки",
  overview: "Обзор поездки",
  map: "Карта",
  weather: "Погода",
  assistant: "Спросить Storbert",
  assistantHint: "Ваш ИИ-гид в поездке",
  schedule: "Расписание",
  stays: "Жильё",
  votes: "Голосования",
  money: "Деньги",
  tripDocuments: "Документы",
  insurance: "Страховка",
  emergency: "Экстренная помощь",
  packing: "Сборы",
  todos: "Дела",
  scrollBack: "Предыдущие вкладки",
  scrollForward: "Ещё вкладки",
  main: "Основная навигация",
  account: "Ваш аккаунт",
  more: "Ещё",
  allTrips: "Все поездки",
  groupPlan: "План",
  groupEssentials: "Главное",
  groupMoney: "Деньги",
  groupPaperwork: "Документы",
};

export default nav;
