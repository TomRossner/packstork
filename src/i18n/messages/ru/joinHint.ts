import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const joinHint: Translation<Messages["joinHint"]> = {
  title: "Добро пожаловать в поездку «{trip}»",
  intro: "С чего начать:",
  scheduleTitle: "Посмотрите план",
  scheduleBody: "Рейсы, жильё и планы на каждый день.",
  packingTitle: "Соберите сумку",
  packingBody: "Ваш личный список, его видите только вы.",
  moneyTitle: "Добавьте свои траты",
  moneyBody: "Packstork посчитает, кто кому должен.",
  close: "Понятно",
};

export default joinHint;
