import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const storbert: Translation<Messages["storbert"]> = {
  more: "Noch ein Tipp von Storbert",
  loading: "Einen Moment…",
  plan: "Mit Storbert planen",
  meet: {
    title: "Das ist Storbert",
    body: "Storbert ist dein KI-Reiseguide. Er plant ganze Reisen, merkt, was fehlt, und schlägt Änderungen vor. Du entscheidest, was dazukommt.",
    planTitle: "Plant eine Reise von Grund auf",
    planBody: "Sag ihm, wer mitkommt, wann es losgeht und wie hoch das Budget ist. Er vergleicht Flüge, Unterkünfte und Wege vor Ort.",
    spotTitle: "Merkt, was fehlt",
    spotBody: "Eine Nacht ohne Unterkunft oder keine Fahrt vom Flughafen: Er weist dich darauf hin.",
    askTitle: "Hilft bei jeder Reise",
    askBody: "Frag nach einer günstigeren Unterkunft oder einer Idee für einen Regentag. Nichts ändert sich, bis du es hinzufügst.",
    honest: "Storbert ist eine KI und kann sich irren. Prüfe Preise und Zeiten, bevor du buchst.",
  },
  planner: {
    hello: "Hallo, ich bin Storbert, dein KI-Reiseguide. Sag mir, wer mitkommt und wann, und ich übernehme die Suche.",
    places: "Noch kein Ziel? Lass die Orte leer, und ich schlage dir drei vor.",
    children: "Reisen Kinder mit? Gib ihr Alter an, und ich berechne den Preis für jedes Kind einzeln.",
    booking: "Ich buche nie etwas. Du bekommst die Links, und du entscheidest.",
  },
  ask: {
    hello: "Hallo, ich bin Storbert. Ich sehe die Orte, Daten und Buchungen dieser Reise. Was brauchst du?",
    detail: "Details helfen mir. „Eine Unterkunft mit Pool unter 150 € pro Nacht“ klappt besser als „ein schönes Hotel“.",
    change: "Hat sich etwas geändert? Sag mir, was los ist, und ich schlage vor, was ihr tun könnt.",
    check: "Ich kann mich irren. Prüfe Preise und Zeiten, bevor du buchst.",
  },
  work: {
    thinking: "Ich überlege, was zu eurer Gruppe passt.",
    searching: "Ich sehe mir Flüge, Unterkünfte und Preise an.",
    writing: "Ich stelle aus meinen Funden einen Plan zusammen.",
    fixing: "Ein Detail passt noch nicht. Ich korrigiere es.",
  },
  found: "Das habe ich gefunden. Vergleiche die Pläne und nimm den, der dir gefällt.",
  added: "Zu deiner Reise hinzugefügt!",
  next: {
    title: "Noch eine Reise geplant?",
    body: "Nenn mir deine Daten und dein Budget, und ich schlage dir Pläne zum Vergleichen vor.",
  },
  empty: {
    button: "Storbert nach Ideen fragen",
    stays: "Finde eine Unterkunft für die Nächte, für die wir noch keine haben.",
    schedule: "Schlag ein paar Unternehmungen für diese Reise vor.",
    todos: "Was sollten wir vor dieser Reise erledigen?",
  },
};

export default storbert;
