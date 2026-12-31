import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const notifications: Translation<Messages["notifications"]> = {
  someone: "Участник",
  someoneLower: "участнику",
  theTrip: "поездке",
  joined: {
    title: "Новый участник",
    body: "{name} присоединяется к поездке «{trip}».",
  },
  guestAdded: {
    title: "Новый участник",
    body: "{name} добавляет {guest} в поездку {trip}.",
  },
  guestLinked: {
    title: "Вас связали: {guest}",
    body: "{name} связывает {guest} с вашим аккаунтом. Расходы, места и сумки теперь ваши.",
  },
  householdSaved: {
    title: "Общий расчёт",
    body: "{name} объединяет расчёты: {people}. Теперь у них один баланс.",
  },
  householdSplit: {
    title: "Раздельный расчёт",
    body: "{name} снова разделяет расчёты: {people}.",
  },
  payReminder: {
    title: "Вы должны {amount}: {name}",
    body: "Дружеское напоминание рассчитаться за поездку {trip}.",
  },
  pollCreated: {
    title: "Новое голосование",
    body: "{name} спрашивает: {question}",
  },
  pollDecided: {
    title: "Голосование завершено",
    body: "{name} выбирает {option}: «{question}»",
  },
  commentAdded: {
    title: "Новый комментарий: {item}",
    body: "{name}: «{comment}»",
  },
  madeAdmin: {
    title: "Теперь вы админ",
    body: "{name} назначает вас админом. Поездка: {trip}.",
  },
  leftTrip: {
    title: "Участник покинул поездку",
    body: "{name} больше не участвует. Поездка: {trip}.",
  },
  invited: {
    title: "Приглашение в поездку",
    body: "Вас пригласили в поездку «{trip}».",
  },
  planVoted: {
    title: "Новый голос за ваши планы",
    body: "Проголосовал участник {name}.",
  },
  planVotedComment: {
    title: "Новый голос за ваши планы",
    body: "Проголосовал участник {name}: «{comment}»",
  },
  planCommented: {
    title: "Новый комментарий к вашим планам",
    body: "{name}: «{comment}»",
  },
  votersInvited: {
    title: "План выбран",
    body: "{name} выбирает план. Можно присоединиться к поездке «{trip}».",
  },
  plannedAdded: {
    title: "Добавлен плановый расход",
    body: "{name}: добавлено «{item}».",
  },
  budgetRowAdded: {
    title: "Добавлен плановый расход",
    body: "{name}: добавлено «{item}» из таблицы бюджета.",
  },
  budgetImported: {
    title: "Таблица бюджета импортирована",
    body: {
      one: "{name}: импортирована {count} таблица бюджета.",
      few: "{name}: импортировано {count} таблицы бюджета.",
      many: "{name}: импортировано {count} таблиц бюджета.",
      other: "{name}: импортировано {count} таблицы бюджета.",
    },
  },
  documentAdded: {
    title: "Добавлен документ",
    body: "{name}: добавлено «{item}».",
  },
  documentUpdated: {
    title: "Документ изменён",
    body: "{name}: изменено «{item}».",
  },
  documentRemoved: {
    title: "Документ удалён",
    body: "{name}: удалено «{item}».",
  },
  expenseAdded: {
    title: "Добавлен расход",
    body: "{name}: добавлено «{item}».",
  },
  expenseUpdated: {
    title: "Расход изменён",
    body: "{name}: изменено «{item}».",
  },
  expenseRemoved: {
    title: "Расход удалён",
    body: "{name}: удалено «{item}».",
  },
  expensePaid: {
    title: "Расход оплачен",
    body: "{name}: «{item}» отмечено как оплаченное.",
  },
  expenseUnpaid: {
    title: "Расход не оплачен",
    body: "{name}: «{item}» отмечено как неоплаченное.",
  },
  settlement: {
    title: "Платёж записан",
    body: "{name} → {to}: платёж записан.",
  },
  insuranceAdded: {
    title: "Добавлена страховка",
    body: "{name}: добавлено «{item}».",
  },
  insuranceUpdated: {
    title: "Страховка изменена",
    body: "{name}: изменено «{item}».",
  },
  insuranceRemoved: {
    title: "Страховка удалена",
    body: "{name}: удалено «{item}».",
  },
  transportAdded: {
    title: "Транспорт добавлен",
    body: "{name}: добавлен транспорт {item}.",
  },
  transportUpdated: {
    title: "Транспорт изменён",
    body: "{name}: изменён транспорт {item}.",
  },
  transportRemoved: {
    title: "Транспорт удалён",
    body: "{name}: удалён транспорт {item}.",
  },
  flightAdded: {
    title: "Добавлен рейс",
    body: "{name}: добавлен рейс {item}.",
  },
  flightsAdded: {
    title: "Добавлены рейсы",
    body: "{name}: добавлены рейсы {item}.",
  },
  flightUpdated: {
    title: "Рейс изменён",
    body: "{name}: изменён рейс {item}.",
  },
  flightRemoved: {
    title: "Рейс удалён",
    body: "{name}: удалён рейс {item}.",
  },
  flightChanged: {
    title: "Изменения в рейсе {item}",
    body: "{route}: {changes}.",
  },
  checkIn: {
    title: "Пора зарегистрироваться: {item}",
    body: "{route}, вылет {when}. Онлайн-регистрация обычно уже открыта.",
  },
  checkInWithCode: {
    title: "Пора зарегистрироваться: {item}",
    body: "{route}, вылет {when}. Номер брони: {code}.",
  },
  stayAdded: {
    title: "Добавлено жильё",
    body: "{name}: добавлено «{item}».",
  },
  stayUpdated: {
    title: "Жильё изменено",
    body: "{name}: изменено «{item}».",
  },
  stayRemoved: {
    title: "Жильё удалено",
    body: "{name}: удалено «{item}».",
  },
  tripDates: {
    title: "Даты поездки изменились",
    body: "{name}: новые даты поездки «{trip}» — {when}.",
  },
  destinationAdded: {
    title: "Добавлено направление",
    body: "{name}: добавлено «{item}».",
  },
  destinationUpdated: {
    title: "Направление изменено",
    body: "{name}: изменено «{item}».",
  },
  destinationRemoved: {
    title: "Направление удалено",
    body: "{name}: удалено «{item}».",
  },
  planAdded: {
    title: "Расписание обновлено",
    body: {
      one: "{name}: добавлено «{item}» на {count} день.",
      few: "{name}: добавлено «{item}» на {count} дня.",
      many: "{name}: добавлено «{item}» на {count} дней.",
      other: "{name}: добавлено «{item}» на {count} дня.",
    },
  },
  planUpdated: {
    title: "Расписание обновлено",
    body: {
      one: "{name}: изменено «{item}» на {count} день.",
      few: "{name}: изменено «{item}» на {count} дня.",
      many: "{name}: изменено «{item}» на {count} дней.",
      other: "{name}: изменено «{item}» на {count} дня.",
    },
  },
  planRemoved: {
    title: "Расписание обновлено",
    body: "{name}: удалено «{item}».",
  },
  assistantApplied: {
    title: "Поездка обновлена",
    body: "{name}: добавлено «{item}» из «Спросить Storbert».",
  },
  assistantRemoved: {
    title: "Поездка обновлена",
    body: "{name} убирает из поездки с помощью Storbert: {removed}.",
  },
  assistantSwapped: {
    title: "Поездка обновлена",
    body: "{name} меняет поездку с помощью Storbert. Добавлено: {item}. Убрано: {removed}.",
  },
  taskAdded: {
    title: "Добавлено дело",
    body: "{name}: добавлено «{item}».",
  },
  taskAssigned: {
    title: "Новое дело для вас",
    body: "{name} поручает вам: «{item}».",
  },
  taskDue: {
    title: "{item}",
    body: {
      zero: "Напоминание: {trip} начинается сегодня.",
      one: "Напоминание: до поездки {trip} остался {count} день.",
      few: "Напоминание: до поездки {trip} осталось {count} дня.",
      many: "Напоминание: до поездки {trip} осталось {count} дней.",
      other: "Напоминание: до поездки {trip} осталось {count} дня.",
    },
  },
  taskEarly: {
    title: "{item}",
    body: {
      one: "Срок {date}. До поездки {trip} остался {count} день.",
      few: "Срок {date}. До поездки {trip} осталось {count} дня.",
      many: "Срок {date}. До поездки {trip} осталось {count} дней.",
      other: "Срок {date}. До поездки {trip} осталось {count} дня.",
    },
  },
  taskDayOne: {
    title: "Ещё не сделано: {item}",
    body: "{trip} начинается сегодня.",
  },
  bringAsked: {
    title: "{name} просит вас кое-что взять",
    body: "Для всей группы: {item}.",
  },
  summary: {
    title: "Сегодня: {trips}",
    body: {
      one: "{count} новое уведомление.",
      few: "{count} новых уведомления.",
      many: "{count} новых уведомлений.",
      other: "{count} новых уведомления.",
    },
  },
  summaryPlain: {
    title: "Сегодня в Packstork",
    body: {
      one: "{count} новое уведомление.",
      few: "{count} новых уведомления.",
      many: "{count} новых уведомлений.",
      other: "{count} новых уведомления.",
    },
  },
  bell: {
    label: "Уведомления",
    labelUnread: "Уведомления, непрочитанных: {count}",
    fresh: "Новых: {count}",
    close: "Закрыть уведомления",
    settings: "Выбрать, что получать",
    caughtUp: "Новых уведомлений нет",
    caughtUpHint: "Здесь появятся приглашения, изменения и напоминания.",
    new: "Новые",
    earlier: "Ранее",
    pushReady: "Уведомления включены на этом устройстве.",
    pushDenied: "Уведомления заблокированы в настройках браузера.",
    pushUnsupported: "Этот браузер не может показывать уведомления.",
    pushOffer: "Получайте уведомления на этом устройстве, даже когда Packstork закрыт.",
    turnOn: "Включить",
    turnOff: "Выключить",
    justNow: "только что",
  },
  passportExpired: {
    title: "Замените паспорт до поездки «{trip}»",
    body: "Он действует до {date}, а поездка закончится позже. Замена может занять месяцы, начните заранее.",
  },
  passportSoon: {
    title: "Проверьте паспорт для поездки «{trip}»",
    body: "Он действует до {date}. Многие страны требуют 6 месяцев действия после поездки, а замена может занять месяцы.",
  },
  passportDate: {
    title: "Срок вашего паспорта истекает {date}",
    body: "Замена может занять месяцы, лучше начать до следующей поездки.",
  },
  taskToday: {
    title: "{item}",
    body: "Срок сегодня, во время поездки {trip}.",
  },
  taskOnTrip: {
    title: "{item}",
    body: "Срок {date}, во время поездки {trip}.",
  },
};

export default notifications;
