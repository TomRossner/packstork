import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const households: Translation<Messages["households"]> = {
  title: "Paare und Familien",
  trigger: "Gemeinsam abrechnen",
  description: "Fasse ein Paar oder eine Familie zusammen, dann haben sie einen gemeinsamen Saldo. Der Anteil jeder Person an jeder Ausgabe bleibt gleich.",
  together: "Zurzeit zusammen",
  change: "Ändern",
  separate: "Getrennt abrechnen",
  separateTitle: "Getrennt abrechnen?",
  separateBody: "{names} haben dann wieder jeweils einen eigenen Saldo. Keine Ausgabe ändert sich.",
  who: "Wer rechnet gemeinsam ab?",
  whoIn: "Wer gehört zu {names}?",
  submit: "Gemeinsam abrechnen",
  guestsHint: "Wessen Anteil jemand anderes zahlt, der gehört automatisch zu dieser Person.",
  badge: "Mit {names}",
  split: {
    option: "Ein Anteil pro Paar oder Familie",
    asOne: "{names} zählen als ein Anteil.",
    done: "Nach Haushalten geteilt",
  },
  remind: {
    button: "{name} erinnern",
    sent: "Erinnert: {when}",
    justNow: "gerade eben",
  },
  across: {
    title: "Über alle deine Reisen",
    getBack: "Du bekommst {amount}",
    owe: "Du schuldest {amount}",
    even: "Quitt",
    hint: "Reisen in derselben Währung werden hier zusammengezählt. Erfasse jede Zahlung bei ihrer Reise.",
  },
  errors: {
    notOnTrip: "Diese Person ist nicht auf dieser Reise.",
    two: "Wähle mindestens zwei Reisende.",
    gone: "Diese Gruppe wurde schon geändert. Lade die Seite neu.",
    ownOnly: "Du kannst nur dein eigenes Paar oder deine eigene Familie ändern. Admins können die anderen ändern.",
    taken: "Jemand aus deiner Auswahl gehört schon zu einem anderen Paar oder einer anderen Familie. Admins können das ändern.",
    nothingOwed: "Hier schuldet dir niemand mehr etwas.",
    noAccount: "Diese Person hat kein Konto und kann nicht benachrichtigt werden.",
  },
};

export default households;
