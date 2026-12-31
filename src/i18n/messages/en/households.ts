/** Couples and families who settle up as one, payment reminders, and what is open across all trips. */
const households = {
  title: "Couples and families",
  trigger: "Settle up as one",
  description: "Put a couple or a family together and they share one balance. Everyone's own part of each expense stays the same.",
  together: "Together now",
  change: "Change",
  separate: "Settle separately",
  separateTitle: "Settle separately?",
  separateBody: "{names} will each have their own balance again. No expense changes.",
  who: "Who settles up together?",
  whoIn: "Who's with {names}?",
  submit: "Settle up as one",
  guestsHint: "Someone whose part is paid by another traveler comes along with that traveler.",
  badge: "With {names}",
  split: {
    option: "One share per couple or family",
    asOne: "{names} count as one share.",
    done: "Split by household",
  },
  remind: {
    button: "Remind {name}",
    sent: "Reminded {when}",
    justNow: "just now",
  },
  across: {
    title: "Across your trips",
    getBack: "You get back {amount}",
    owe: "You owe {amount}",
    even: "Even",
    hint: "Trips in the same currency are added up here. Record each payment on its own trip.",
  },
  errors: {
    notOnTrip: "That person isn't on this trip.",
    two: "Choose at least two travelers.",
    gone: "This group was already changed. Reload the page.",
    ownOnly: "You can only change your own couple or family. An admin can change the others.",
    taken: "Someone you chose is already in another couple or family. An admin can move them.",
    nothingOwed: "Nothing is owed to you here any more.",
    noAccount: "They don't have an account, so there's no way to notify them.",
  },
};

export default households;
