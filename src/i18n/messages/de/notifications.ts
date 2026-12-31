import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const notifications: Translation<Messages["notifications"]> = {
  someone: "Ein:e Reisende:r",
  someoneLower: "eine:n Reisende:n",
  theTrip: "die Reise",
  joined: {
    title: "Neue:r Reisende:r",
    body: "{name} ist {trip} beigetreten.",
  },
  guestAdded: {
    title: "Neue Person auf der Reise",
    body: "{name} hat {guest} zu {trip} hinzugefügt.",
  },
  guestLinked: {
    title: "Du bist mit {guest} verknüpft",
    body: "{name} hat {guest} mit deinem Konto verknüpft. Kosten, Sitzplätze und Taschen gehören jetzt dir.",
  },
  householdSaved: {
    title: "Gemeinsame Abrechnung",
    body: "{name} hat {people} zusammengefasst. Sie haben jetzt einen gemeinsamen Saldo.",
  },
  householdSplit: {
    title: "Getrennte Abrechnung",
    body: "{name} hat die Abrechnung von {people} wieder getrennt.",
  },
  payReminder: {
    title: "Du schuldest {name} {amount}",
    body: "Eine freundliche Erinnerung, für {trip} abzurechnen.",
  },
  pollCreated: {
    title: "Neue Abstimmung",
    body: "{name} fragt: {question}",
  },
  pollDecided: {
    title: "Die Abstimmung ist entschieden",
    body: "{name} hat {option} für „{question}“ gewählt",
  },
  commentAdded: {
    title: "Neuer Kommentar zu {item}",
    body: "{name}: „{comment}“",
  },
  madeAdmin: {
    title: "Du bist jetzt Admin",
    body: "{name} hat dich zum Admin gemacht. Reise: {trip}.",
  },
  leftTrip: {
    title: "Jemand hat die Reise verlassen",
    body: "{name} ist nicht mehr dabei. Reise: {trip}.",
  },
  invited: {
    title: "Einladung zu einer Reise",
    body: "Du bist zu {trip} eingeladen.",
  },
  planVoted: {
    title: "Neue Stimme zu deinen Plänen",
    body: "{name} hat abgestimmt.",
  },
  planVotedComment: {
    title: "Neue Stimme zu deinen Plänen",
    body: "{name} hat abgestimmt: „{comment}“",
  },
  planCommented: {
    title: "Neuer Kommentar zu deinen Plänen",
    body: "{name}: „{comment}“",
  },
  votersInvited: {
    title: "Ein Plan wurde gewählt",
    body: "{name} hat einen Plan gewählt. Du kannst {trip} beitreten.",
  },
  plannedAdded: {
    title: "Geplante Kosten hinzugefügt",
    body: "{name} hat {item} hinzugefügt.",
  },
  budgetRowAdded: {
    title: "Geplante Kosten hinzugefügt",
    body: "{name} hat {item} aus einer Budgettabelle hinzugefügt.",
  },
  budgetImported: {
    title: "Budgettabelle importiert",
    body: {
      one: "{name} hat {count} Budgettabelle importiert.",
      other: "{name} hat {count} Budgettabellen importiert.",
    },
  },
  documentAdded: {
    title: "Dokument hinzugefügt",
    body: "{name} hat {item} hinzugefügt.",
  },
  documentUpdated: {
    title: "Dokument aktualisiert",
    body: "{name} hat {item} aktualisiert.",
  },
  documentRemoved: {
    title: "Dokument entfernt",
    body: "{name} hat {item} entfernt.",
  },
  expenseAdded: {
    title: "Ausgabe hinzugefügt",
    body: "{name} hat {item} hinzugefügt.",
  },
  expenseUpdated: {
    title: "Ausgabe aktualisiert",
    body: "{name} hat {item} aktualisiert.",
  },
  expenseRemoved: {
    title: "Ausgabe entfernt",
    body: "{name} hat {item} entfernt.",
  },
  expensePaid: {
    title: "Ausgabe als bezahlt markiert",
    body: "{name} hat {item} als bezahlt markiert.",
  },
  expenseUnpaid: {
    title: "Ausgabe als unbezahlt markiert",
    body: "{name} hat {item} als unbezahlt markiert.",
  },
  settlement: {
    title: "Zahlung erfasst",
    body: "{name} hat {to} bezahlt.",
  },
  insuranceAdded: {
    title: "Versicherung hinzugefügt",
    body: "{name} hat {item} hinzugefügt.",
  },
  insuranceUpdated: {
    title: "Versicherung aktualisiert",
    body: "{name} hat {item} aktualisiert.",
  },
  insuranceRemoved: {
    title: "Versicherung entfernt",
    body: "{name} hat {item} entfernt.",
  },
  transportAdded: {
    title: "Verbindung hinzugefügt",
    body: "{name} hat {item} hinzugefügt.",
  },
  transportUpdated: {
    title: "Verbindung geändert",
    body: "{name} hat {item} geändert.",
  },
  transportRemoved: {
    title: "Verbindung entfernt",
    body: "{name} hat {item} entfernt.",
  },
  flightAdded: {
    title: "Flug hinzugefügt",
    body: "{name} hat {item} hinzugefügt.",
  },
  flightsAdded: {
    title: "Flüge hinzugefügt",
    body: "{name} hat {item} hinzugefügt.",
  },
  flightUpdated: {
    title: "Flug aktualisiert",
    body: "{name} hat {item} aktualisiert.",
  },
  flightRemoved: {
    title: "Flug entfernt",
    body: "{name} hat {item} entfernt.",
  },
  flightChanged: {
    title: "{item} hat sich geändert",
    body: "{route}: {changes}.",
  },
  checkIn: {
    title: "Zeit zum Einchecken: {item}",
    body: "{route} startet am {when}. Der Online-Check-in ist meist schon offen.",
  },
  checkInWithCode: {
    title: "Zeit zum Einchecken: {item}",
    body: "{route} startet am {when}. Buchungsnummer: {code}.",
  },
  stayAdded: {
    title: "Unterkunft hinzugefügt",
    body: "{name} hat {item} hinzugefügt.",
  },
  stayUpdated: {
    title: "Unterkunft aktualisiert",
    body: "{name} hat {item} aktualisiert.",
  },
  stayRemoved: {
    title: "Unterkunft entfernt",
    body: "{name} hat {item} entfernt.",
  },
  tripDates: {
    title: "Reisedaten geändert",
    body: "{name} hat die Daten von {trip} geändert: {when}.",
  },
  destinationAdded: {
    title: "Reiseziel hinzugefügt",
    body: "{name} hat {item} hinzugefügt.",
  },
  destinationUpdated: {
    title: "Reiseziel aktualisiert",
    body: "{name} hat {item} aktualisiert.",
  },
  destinationRemoved: {
    title: "Reiseziel entfernt",
    body: "{name} hat {item} entfernt.",
  },
  planAdded: {
    title: "Zeitplan aktualisiert",
    body: {
      one: "{name} hat {item} hinzugefügt.",
      other: "{name} hat {item} an {count} Tagen hinzugefügt.",
    },
  },
  planUpdated: {
    title: "Zeitplan aktualisiert",
    body: {
      one: "{name} hat {item} aktualisiert.",
      other: "{name} hat {item} an {count} Tagen aktualisiert.",
    },
  },
  planRemoved: {
    title: "Zeitplan aktualisiert",
    body: "{name} hat {item} entfernt.",
  },
  assistantApplied: {
    title: "Reise aktualisiert",
    body: "{name} hat {item} über Frag Storbert hinzugefügt.",
  },
  assistantRemoved: {
    title: "Reise aktualisiert",
    body: "{name} hat mit Storbert {removed} entfernt.",
  },
  assistantSwapped: {
    title: "Reise aktualisiert",
    body: "{name} hat mit Storbert {item} hinzugefügt und {removed} entfernt.",
  },
  taskAdded: {
    title: "To-do hinzugefügt",
    body: "{name} hat {item} hinzugefügt.",
  },
  taskAssigned: {
    title: "Neues To-do für dich",
    body: "{name} hat dir ein To-do gegeben: {item}.",
  },
  taskDue: {
    title: "{item}",
    body: {
      zero: "Erinnerung: {trip} beginnt heute.",
      one: "Erinnerung: {trip} beginnt morgen.",
      other: "Erinnerung: {trip} beginnt in {count} Tagen.",
    },
  },
  taskEarly: {
    title: "{item}",
    body: {
      one: "Fällig am {date}. {trip} beginnt morgen.",
      other: "Fällig am {date}. {trip} beginnt in {count} Tagen.",
    },
  },
  taskDayOne: {
    title: "Noch offen: {item}",
    body: "{trip} beginnt heute.",
  },
  bringAsked: {
    title: "{name} bittet dich, etwas mitzubringen",
    body: "Für die ganze Gruppe: {item}.",
  },
  summary: {
    title: "Heute: {trips}",
    body: {
      one: "{count} neue Benachrichtigung.",
      other: "{count} neue Benachrichtigungen.",
    },
  },
  summaryPlain: {
    title: "Heute auf Packstork",
    body: {
      one: "{count} neue Benachrichtigung.",
      other: "{count} neue Benachrichtigungen.",
    },
  },
  bell: {
    label: "Benachrichtigungen",
    labelUnread: "Benachrichtigungen, {count} ungelesen",
    fresh: "{count} neu",
    close: "Benachrichtigungen schließen",
    settings: "Auswählen, was du bekommst",
    caughtUp: "Du bist auf dem neuesten Stand",
    caughtUpHint: "Einladungen, Änderungen und Erinnerungen erscheinen hier.",
    new: "Neu",
    earlier: "Früher",
    pushReady: "Benachrichtigungen sind auf diesem Gerät an.",
    pushDenied: "Benachrichtigungen sind in den Browsereinstellungen blockiert.",
    pushUnsupported: "Dieser Browser kann keine Benachrichtigungen anzeigen.",
    pushOffer: "Erhalte Benachrichtigungen auf diesem Gerät, auch wenn Packstork geschlossen ist.",
    turnOn: "Einschalten",
    turnOff: "Ausschalten",
    justNow: "gerade eben",
  },
  passportExpired: {
    title: "Erneuere deinen Pass vor {trip}",
    body: "Er ist bis {date} gültig, das ist vor dem Ende der Reise. Die Erneuerung kann Monate dauern, fang also bald an.",
  },
  passportSoon: {
    title: "Prüf deinen Pass für {trip}",
    body: "Er ist bis {date} gültig. Viele Länder verlangen 6 Monate Gültigkeit nach der Reise, und die Erneuerung kann Monate dauern.",
  },
  passportDate: {
    title: "Dein Pass läuft am {date} ab",
    body: "Die Erneuerung kann Monate dauern, fang also am besten vor deiner nächsten Reise an.",
  },
  taskToday: {
    title: "{item}",
    body: "Heute fällig, während {trip}.",
  },
  taskOnTrip: {
    title: "{item}",
    body: "Fällig am {date}, während {trip}.",
  },
};

export default notifications;
