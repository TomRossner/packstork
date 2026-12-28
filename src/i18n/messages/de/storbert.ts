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
  added: "Deine Reise ist aktualisiert!",
  next: {
    title: "Noch eine Reise geplant?",
    body: "Nenn mir deine Daten und dein Budget, und ich schlage dir Pläne zum Vergleichen vor.",
  },
  empty: {
    button: "Storbert nach Ideen fragen",
  },
  panel: {
    title: "Storbert zu diesem Bereich fragen",
    all: "Alle Fragen und Antworten",
    ready: "Storbert hat eine Antwort",
    working: "Storbert arbeitet daran",
    askedIn: "Gefragt unter {section}",
  },
  sections: {
    stays: {
      hint: "Ich kann Unterkünfte finden oder eine Idee gegen eine bessere tauschen.",
      ask1: "Finde eine Unterkunft für die Nächte, für die wir noch keine haben.",
      ask2: "Tausche die noch nicht gebuchten Unterkünfte gegen günstigere.",
      ask3: "Liegen unsere Unterkünfte nah an dem, was wir vorhaben?",
    },
    schedule: {
      hint: "Ich kann einen freien Tag füllen oder tauschen, was nicht mehr passt.",
      ask1: "Schlag ein paar Unternehmungen für diese Reise vor.",
      ask2: "Es könnte regnen: Tausche einen Plan im Freien gegen etwas drinnen.",
      ask3: "Wie kommen wir vom Flughafen zur Unterkunft?",
    },
    map: {
      hint: "Ich kann Orte vorschlagen und was man dort machen kann.",
      ask1: "Schlag einen Ort vor, der sich für diese Reise lohnt.",
      ask2: "Was lohnt sich in der Nähe unserer Unterkünfte?",
      ask3: "Liegen manche Stopps zu weit auseinander?",
    },
    packing: {
      hint: "Ich kann die gemeinsame Liste ergänzen oder streichen, was ihr nicht braucht. Die Taschen Einzelner sehe ich nicht.",
      ask1: "Was gehört auf die gemeinsame Packliste?",
      ask2: "Was brauchen wir für das Wetter dort?",
      ask3: "Streiche, was wir nicht brauchen.",
    },
    money: {
      hint: "Ich kann das Budget ergänzen und nach Einsparungen suchen. Ich sehe Summen, nicht, wer bezahlt hat.",
      ask1: "Was fehlt in unserem Budget?",
      ask2: "Wo können wir sparen?",
      ask3: "Wie viel sollten wir für Essen einplanen?",
    },
    insurance: {
      hint: "Ich kann erklären, worauf ihr beim Schutz achten solltet. Eure Policen kann ich nicht lesen, also klärt Details mit dem Versicherer.",
      ask1: "Was sollte unsere Versicherung auf dieser Reise abdecken?",
      ask2: "Decken unsere Policen alle Reisetage ab?",
      ask3: "Was würde eine Versicherung ungefähr kosten?",
    },
    todos: {
      hint: "Ich kann vorschlagen, was vor der Abreise zu erledigen ist, und streichen, was nicht mehr nötig ist.",
      ask1: "Was sollten wir vor dieser Reise erledigen?",
      ask2: "Was müssen wir früh buchen?",
      ask3: "Streiche To-dos, die wir nicht mehr brauchen.",
    },
  },
};

export default storbert;
