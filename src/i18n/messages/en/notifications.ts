const notifications = {
  someone: "A traveler",
  someoneLower: "a traveler",
  theTrip: "the trip",
  joined: {
    title: "New traveler",
    body: "{name} joined {trip}.",
  },
  guestAdded: {
    title: "New traveler",
    body: "{name} added {guest} to {trip}.",
  },
  guestLinked: {
    title: "You're linked to {guest}",
    body: "{name} linked {guest} to your account. Their costs, seats and bags are yours now.",
  },
  householdSaved: {
    title: "Settling up as one",
    body: "{name} put {people} together. They share one balance now.",
  },
  householdSplit: {
    title: "Settling up separately",
    body: "{name} set {people} to settle up separately again.",
  },
  payReminder: {
    title: "You owe {name} {amount}",
    body: "A friendly reminder to settle up for {trip}.",
  },
  pollCreated: {
    title: "New vote",
    body: "{name} asks: {question}",
  },
  pollDecided: {
    title: "The vote is decided",
    body: "{name} picked {option} for “{question}”",
  },
  commentAdded: {
    title: "New comment on {item}",
    body: "{name}: “{comment}”",
  },
  madeAdmin: {
    title: "You're an admin now",
    body: "{name} made you an admin of {trip}.",
  },
  leftTrip: {
    title: "A traveler left",
    body: "{name} left {trip}.",
  },
  invited: {
    title: "Trip invitation",
    body: "You are invited to {trip}.",
  },
  planVoted: {
    title: "New vote on your plans",
    body: "{name} voted.",
  },
  planVotedComment: {
    title: "New vote on your plans",
    body: "{name} voted: “{comment}”",
  },
  planCommented: {
    title: "New comment on your plans",
    body: "{name}: “{comment}”",
  },
  votersInvited: {
    title: "A plan was picked",
    body: "{name} picked a plan. You can join {trip}.",
  },
  plannedAdded: {
    title: "Planned cost added",
    body: "{name} added {item}.",
  },
  budgetRowAdded: {
    title: "Planned cost added",
    body: "{name} added {item} from a budget sheet.",
  },
  budgetImported: {
    title: "Budget sheet imported",
    body: {
      one: "{name} imported {count} budget table.",
      other: "{name} imported {count} budget tables.",
    },
  },
  documentAdded: {
    title: "Document added",
    body: "{name} added {item}.",
  },
  documentUpdated: {
    title: "Document updated",
    body: "{name} updated {item}.",
  },
  documentRemoved: {
    title: "Document removed",
    body: "{name} removed {item}.",
  },
  expenseAdded: {
    title: "Expense added",
    body: "{name} added {item}.",
  },
  expenseUpdated: {
    title: "Expense updated",
    body: "{name} updated {item}.",
  },
  expenseRemoved: {
    title: "Expense removed",
    body: "{name} removed {item}.",
  },
  expensePaid: {
    title: "Expense marked paid",
    body: "{name} marked {item} as paid.",
  },
  expenseUnpaid: {
    title: "Expense marked unpaid",
    body: "{name} marked {item} as unpaid.",
  },
  settlement: {
    title: "Settlement recorded",
    body: "{name} paid {to}.",
  },
  insuranceAdded: {
    title: "Insurance added",
    body: "{name} added {item}.",
  },
  insuranceUpdated: {
    title: "Insurance updated",
    body: "{name} updated {item}.",
  },
  insuranceRemoved: {
    title: "Insurance removed",
    body: "{name} removed {item}.",
  },
  transportAdded: {
    title: "Transport added",
    body: "{name} added {item}.",
  },
  transportUpdated: {
    title: "Transport updated",
    body: "{name} updated {item}.",
  },
  transportRemoved: {
    title: "Transport removed",
    body: "{name} removed {item}.",
  },
  flightAdded: {
    title: "Flight added",
    body: "{name} added {item}.",
  },
  flightsAdded: {
    title: "Flights added",
    body: "{name} added {item}.",
  },
  flightUpdated: {
    title: "Flight updated",
    body: "{name} updated {item}.",
  },
  flightRemoved: {
    title: "Flight removed",
    body: "{name} removed {item}.",
  },
  flightChanged: {
    title: "{item} changed",
    body: "{route}: {changes}.",
  },
  checkIn: {
    title: "Time to check in: {item}",
    body: "{route} leaves on {when}. Online check-in is usually open by now.",
  },
  checkInWithCode: {
    title: "Time to check in: {item}",
    body: "{route} leaves on {when}. Confirmation number: {code}.",
  },
  stayAdded: {
    title: "Stay added",
    body: "{name} added {item}.",
  },
  stayUpdated: {
    title: "Stay updated",
    body: "{name} updated {item}.",
  },
  stayRemoved: {
    title: "Stay removed",
    body: "{name} removed {item}.",
  },
  tripDates: {
    title: "Trip dates changed",
    body: "{name} moved {trip} to {when}.",
  },
  destinationAdded: {
    title: "Destination added",
    body: "{name} added {item}.",
  },
  destinationUpdated: {
    title: "Destination updated",
    body: "{name} updated {item}.",
  },
  destinationRemoved: {
    title: "Destination removed",
    body: "{name} removed {item}.",
  },
  planAdded: {
    title: "Schedule updated",
    body: {
      one: "{name} added {item}.",
      other: "{name} added {item} on {count} days.",
    },
  },
  planUpdated: {
    title: "Schedule updated",
    body: {
      one: "{name} updated {item}.",
      other: "{name} updated {item} on {count} days.",
    },
  },
  planRemoved: {
    title: "Schedule updated",
    body: "{name} removed {item}.",
  },
  assistantApplied: {
    title: "Trip updated",
    body: "{name} added {item} from Ask Storbert.",
  },
  assistantRemoved: {
    title: "Trip updated",
    body: "{name} removed {removed} with Ask Storbert.",
  },
  assistantSwapped: {
    title: "Trip updated",
    body: "{name} added {item} and removed {removed} with Ask Storbert.",
  },
  taskAdded: {
    title: "To-do added",
    body: "{name} added {item}.",
  },
  taskAssigned: {
    title: "New to-do for you",
    body: "{name} gave you a to-do: {item}.",
  },
  taskDue: {
    title: "{item}",
    body: {
      zero: "Reminder: {trip} starts today.",
      one: "Reminder: {trip} starts tomorrow.",
      other: "Reminder: {trip} starts in {count} days.",
    },
  },
  taskEarly: {
    title: "{item}",
    body: {
      one: "Due {date}. {trip} starts tomorrow.",
      other: "Due {date}. {trip} starts in {count} days.",
    },
  },
  taskDayOne: {
    title: "Still to do: {item}",
    body: "{trip} starts today.",
  },
  bringAsked: {
    title: "{name} asked you to bring something",
    body: "For the whole group: {item}.",
  },
  summary: {
    title: "Today in {trips}",
    body: {
      one: "{count} new notification.",
      other: "{count} new notifications.",
    },
  },
  summaryPlain: {
    title: "Today on Packstork",
    body: {
      one: "{count} new notification.",
      other: "{count} new notifications.",
    },
  },
  bell: {
    label: "Notifications",
    labelUnread: "Notifications, {count} unread",
    fresh: "{count} new",
    close: "Close notifications",
    settings: "Choose what you get",
    caughtUp: "You're all caught up",
    caughtUpHint: "Trip invites, changes and reminders will show up here.",
    new: "New",
    earlier: "Earlier",
    pushReady: "Alerts are on for this device.",
    pushDenied: "Notifications are blocked in this browser's settings.",
    pushUnsupported: "This browser can't show alerts.",
    pushOffer: "Get alerts on this device, even when Packstork is closed.",
    turnOn: "Turn on",
    turnOff: "Turn off",
    justNow: "just now",
  },
  passportExpired: {
    title: "Renew your passport before {trip}",
    body: "It's valid until {date}, which is before the trip ends. Renewing can take months, so start soon.",
  },
  passportSoon: {
    title: "Check your passport for {trip}",
    body: "It's valid until {date}. Many countries ask for 6 months left after the trip, and renewing can take months.",
  },
  passportDate: {
    title: "Your passport runs out on {date}",
    body: "Renewing can take months, so it's worth starting before your next trip.",
  },
  taskToday: {
    title: "{item}",
    body: "Due today, during {trip}.",
  },
  taskOnTrip: {
    title: "{item}",
    body: "Due {date}, during {trip}.",
  },
};

export default notifications;
