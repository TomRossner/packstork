import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const guide: Translation<Messages["guide"]> = {
  landing: {
    eyebrow: "Gruppenreisen entspannt planen",
    heading: "Gemeinsam planen. Jeden Tag genießen.",
    intro: "Ein gemeinsamer Ort für Plan, Karte, Wetter, Packliste und wer wem was schuldet – für alle, die mitkommen.",
    register: "Jetzt planen",
    signIn: "Anmelden",
    features: "Funktionen",
    featuresTitle: "Alles, was die Reise braucht – und nicht mehr",
    featuresIntro: "Jeder Teil von Packstork macht eine Sache gut, und alle auf der Reise sehen dasselbe.",
    map: {
      title: "Karte",
      body: "Jeder Stopp markiert, die Route nur einen Tipp entfernt.",
    },
    schedule: {
      title: "Ablauf",
      body: "Flüge, Unterkünfte und Pläne in einer Zeitleiste, Tag für Tag.",
    },
    weather: {
      title: "Wetter",
      body: "Die Vorhersage für jeden Ort, an den Tagen, an denen du dort bist.",
    },
    documents: {
      title: "Dokumente",
      body: "Pässe, Tickets und Versicherung – griffbereit, wenn du sie brauchst.",
    },
    packing: {
      title: "Packen",
      body: "Taschen aus deinem eigenen Kleiderschrank gepackt, plus eine gemeinsame Liste.",
    },
    expenses: {
      title: "Geld",
      body: "Kosten fair teilen und sehen, wer wem was schuldet – in jeder Währung.",
    },
    preview: {
      trip: "Langes Wochenende in Lissabon",
      dates: "9.–12. Okt.",
      day: "Heute",
      plan1: "Mit der Tram 28 nach Alfama",
      plan2: "Abendessen in der Taberna",
      weather: "Sonnig, 24°",
      split: "Maya hat das Abendessen bezahlt",
      splitAmount: "42 € · durch 3 geteilt",
      packed: "12 von 15 gepackt",
    },
    stepsTitle: "In drei Schritten startklar",
    step1: {
      title: "Reise erstellen",
      body: "Wähle Daten, Länder und Währung.",
    },
    step2: {
      title: "Leute einladen",
      body: "Teile einen Link oder QR-Code. Alle planen zusammen.",
    },
    step3: {
      title: "Los geht's",
      body: "Ablauf, Wetter und Taschen reisen mit dir.",
    },
    closingTitle: "Wohin geht es als Nächstes?",
    closingBody: "Deine nächste Reise ist nur ein paar Tipps entfernt.",
    footer: "Gemacht für Menschen, die zusammen reisen.",
  },
  how: {
    metaTitle: "So funktioniert's",
    metaDescription: "Was jeder Teil von Packstork macht und wie du ihn nutzt.",
    heading: "So funktioniert Packstork",
    intro: "Packstork hält die ganze Reise für alle Mitreisenden an einem Ort: Plan, Wetter, Geld, Dokumente und Gepäck. Das macht jeder Teil.",
    gettingStarted: "Erste Schritte",
    steps: {
      create: {
        title: "Reise erstellen",
        body: "Trag Name, Daten und Länder selbst ein, oder lass Storbert planen und vergleiche drei Pläne mit Preisen.",
      },
      group: {
        title: "Hol die Gruppe dazu",
        body: "Lade per E-Mail ein oder teile einen Beitrittslink oder QR-Code. Alle mit einem Packstork-Konto können beitreten.",
      },
      plan: {
        title: "Gemeinsam planen",
        body: "Füge Ziele, Flüge, Unterkünfte und Aktivitäten hinzu. Alle arbeiten mit demselben Plan.",
      },
      pack: {
        title: "Packen und los",
        body: "Prüfe die Vorhersage, hänge deine Dokumente an und packe aus deinem Kleiderschrank mit Vorschlägen fürs Wetter.",
      },
    },
    worthKnowing: "Gut zu wissen",
    worthKnowingBody: "Nützliches, das man leicht übersieht.",
    tips: {
      vote: {
        title: "Lass Freunde abstimmen",
        body: "Teile Storberts Pläne per Link. Freunde stimmen ohne Konto ab und lesen die Pläne in ihrer Sprache.",
      },
      booking: {
        title: "Aus einer Bestätigung ausfüllen",
        body: "Füge ein PDF, ein Bild oder den E-Mail-Text ein, und Flüge, Unterkünfte, Züge und Autos werden für dich ausgefüllt.",
      },
      receipt: {
        title: "Beleg scannen",
        body: "Mach ein Foto, und Geschäft, Summe, Währung und Datum sind ausgefüllt. Wie geteilt wird, entscheidest du.",
      },
      closet: {
        title: "Viele Kleidungsstücke auf einmal",
        body: "Auf ein Foto passt ein ganzer Stapel. Storbert listet auf, was er sieht, und du hakst ab, was dazukommt.",
      },
      tickets: {
        title: "Tickets ohne Internet",
        body: "Am Flugtag stehen deine Tickets oben auf der Reise-Startseite. Öffne Packstork vor der Abreise online, dann gehen sie auch offline auf.",
      },
      family: {
        title: "Zeig der Familie die Reise",
        body: "Unter Teilen gibt es einen Link für alle, die zu Hause bleiben. Sie sehen Route und Tage, aber kein Geld und keine Dokumente.",
      },
    },
    insideTrip: "In einer Reise",
    insideTripBody: "Jede Reise hat diese Tabs. Alle Mitreisenden können sie sehen und bearbeiten.",
    trip: {
      overview: {
        title: "Übersicht",
        body: "Das Dashboard der Reise: was als Nächstes ansteht, der Packfortschritt, dein Saldo, eine Woche Wetter, die Reisenden und die Route.",
        p1: "Während der Reise öffnet die Reise-Startseite mit Heute: was als Nächstes kommt mit Countdown, die Unterkunft für heute Nacht, das Wetter und dein nächster Flug. Darüber sind Schnelltasten: Beleg scannen, Ausgabe hinzufügen, Tickets und Dokumente öffnen oder Storbert fragen.",
        p2: "Ist die Reise vorbei, ändert sich die Reise-Startseite: wer wem noch etwas schuldet, die Reise in Zahlen, was ihr an jedem Tag gemacht habt und eine Taste, um sie fürs nächste Mal zu kopieren.",
        p3: "Kopiere die Reise über ihr Banner, um sie zu neuen Daten noch einmal zu planen, und wähle, welche Orte, Pläne, Buchungen und Listen mitkommen. Kopierte Buchungen stehen auf „Noch nicht gebucht“, bis du auf „Gebucht“ tippst.",
        p4: "Füge ein Kind oder jemanden, der sich nicht registrieren möchte, über die Liste der Reisenden hinzu. Die Person zählt bei Kosten, Sitzplätzen und beim Packen mit, und du wählst, wer für sie zahlt. Tritt sie später bei, verknüpfe sie mit ihrem Konto.",
        p5: "Tippe oben auf jeder Reiseseite auf Suchen, um eine Buchungsnummer, einen Plan, eine Unterkunft, ein Dokument, eine Ausgabe, eine Aufgabe oder einen Kommentar zu finden und direkt dorthin zu springen. Die Taschen der anderen bleiben privat.",
        p6: "Auf der Seite „Reisen“ steht deine nächste Reise oben: wie viele Tage es noch sind, was als Nächstes kommt, was noch zu tun ist und ab zwei Wochen vorher dein Gepäck. Während der Reise siehst du dort die Pläne für heute.",
      },
      map: {
        title: "Karte",
        body: "Halte, Unterkünfte, Aktivitäten, Pläne und Flughäfen auf einer gemeinsamen Karte.",
        p1: "Gib einer Aktivität einen Ort, um sie zu markieren. Wähle über der Karte einen Tag, um nur diesen zu sehen, und tippe auf eine Markierung für Details und Route.",
      },
      weather: {
        title: "Wetter",
        body: "Eine Tagesvorhersage für jedes Ziel: Temperatur, Regen, Wind und Wetterlage.",
        p1: "Halte, die die Vorhersage noch nicht erreicht, zeigen, wie ihre Tage üblicherweise sind, aus den letzten fünf Jahren.",
        p2: "Öffne einen Tag für den stündlichen Verlauf: Temperatur, Regen, Wind, Sonnenauf- und -untergang und UV.",
        p3: "Lies Temperaturen in °C oder °F: oben bei Wetter umschalten, und die ganze App folgt.",
      },
      schedule: {
        title: "Zeitplan",
        body: "Jeder Reisetag als Liste oder Kalender, mit Flügen und Plänen in Reihenfolge.",
        p1: "Was noch keinen Tag hat, etwa eine Veranstaltung, die Storbert gefunden hat, wartet oben, bis du einen auswählst. Wenn du eine Reise kürzt, stehen dort auch die Pläne der entfernten Tage.",
        p2: "Packstork prüft kommende Flüge laufend und benachrichtigt alle an Bord, wenn sich Zeiten oder Terminals ändern. Am Tag vor einem Flug erinnert es alle an Bord ans Einchecken, mit der Buchungsnummer.",
        p3: "Liegen zwei Pläne derselben Personen zur selben Zeit, weist der Zeitplan darauf hin. Startet dein Flug am Abend davor, beginnst du die Reise mit einem Tippen einen Tag früher.",
        p4: "Nicht alle kommen mit? Wähle bei Plänen und Aktivitäten, wer mitkommt, und bei jeder Unterkunft, wer dort schläft. Hinweise zählen dann nur diese Personen, und neue Kosten werden unter ihnen geteilt.",
      },
      stays: {
        title: "Unterkünfte",
        body: "Hotels und Ferienwohnungen mit An- und Abreise, Adresse und Bestätigungsnummer.",
        p1: "Speichere Links zu einer Unterkunft, etwa ihre Buchungsseite. Liegen ihre Daten außerhalb der Reise, wird sie markiert, damit du sie korrigieren kannst.",
        p2: "Du siehst, für welche Nächte eine Unterkunft fehlt und wann zwei für dieselbe Nacht gebucht sind.",
        p3: "Check-in- oder Check-out-Zeit unbekannt? Lass sie leer. Der Check-in steht nach der Fahrt, die dich hinbringt, und der Check-out vor der, mit der du weiterreist.",
      },
      votes: {
        title: "Abstimmungen",
        body: "Uneinig beim Restaurant oder Hotel? Lass die Gruppe abstimmen.",
        p1: "Alle haken jede Option an, die ihnen passt, und können weitere vorschlagen. Wer gefragt hat oder ein Admin wählt eine aus und fügt sie dem Zeitplan oder den Unterkünften hinzu.",
        p2: "Du kannst Abstimmungen, Unterkünfte und alles im Zeitplan kommentieren. Öffne einen Eintrag, um die Kommentare zu lesen oder einen zu schreiben.",
      },
      assistant: {
        title: "Frag Storbert",
        body: "Ein Assistent für die Reise: Frag nach einer günstigeren Unterkunft, einem Tagesausflug oder einer Fahrt zum Flughafen, und füge die Änderungen hinzu, die dir gefallen.",
        p1: "Was fehlt zeigt Nächte ohne Unterkunft, Flüge ohne Weg zum oder vom Flughafen, Ideen, die kurz vor der Reise noch nicht gebucht sind, und Reisende ohne Versicherung. Dafür braucht es keine KI, und die Liste steht auch auf der Startseite der Reise.",
        p2: "Frag in deinen eigenen Worten. Storbert liest Pläne, Buchungen, Budget, To-dos und die gemeinsame Packliste der Reise (nie Namen oder E-Mails der Reisenden), sucht, wenn er kann, und schlägt Änderungen mit Preisen und Links vor.",
        p3: "Nichts ändert sich, bis jemand von der Reise die Änderungen ankreuzt und ihnen zustimmt. Neue Buchungen kommen als Noch nicht gebucht an, und alle bekommen eine Benachrichtigung.",
        p4: "Er kann auch vorschlagen, etwas zu ersetzen oder zu entfernen. Was gebucht ist oder Kosten hat, fasst er nie an, und du siehst vor dem Zustimmen, was wegfällt. Die eigenen Taschen bleiben privat: Er sieht nur die gemeinsame Packliste.",
        p5: "Frag unter einer Antwort nach, etwa „günstiger als das“, und er weiß noch, worum es ging.",
      },
      money: {
        title: "Geld",
        body: "Geteilte Ausgaben und Salden unter Ausgaben, die vor der Reise geplanten Kosten unter Budgetplan.",
        p1: "Tabellen im Budgetplan erfassen Flüge, Unterkünfte, Autos und alles andere. Importiere sie aus Excel und mach aus einer Zeile eine echte Ausgabe, sobald sie bezahlt ist.",
        p2: "Unter Abrechnen bezahlst du direkt per PayPal, Bit oder PayBox, wenn die andere Person sie in ihrem Profil hinterlegt hat.",
        p3: "Bezahle in jeder Währung. Jede Ausgabe wird zum Kurs ihres Tages umgerechnet und behält ihn beim Bearbeiten.",
        p4: "Fasse ein Paar oder eine Familie mit Gemeinsam abrechnen zusammen, dann haben sie einen Saldo. Teilst du eine Ausgabe gleichmäßig, kann jedes Paar oder jede Familie als ein Anteil zählen.",
        p5: "Du wartest auf dein Geld? Tippe unter Abrechnen neben der Zahlung auf Erinnern, höchstens einmal am Tag. Unter Reisen siehst du zusammengezählt, was zwischen dir und anderen auf allen Reisen offen ist.",
        p6: "Vergleiche Ausgaben und Budget nach Kategorie und exportiere alles nach Excel.",
      },
      documents: {
        title: "Dokumente",
        body: "Tickets, Buchungen und andere Dateien für die ganze Gruppe, dazu persönliche Dokumente der Reisenden.",
        p1: "Dein Pass und Ausweis werden nur geteilt, wenn du sie an diese Reise anhängst.",
        p2: "Einreise und Visa zeigt, was jedes Land vom Pass der Reisenden verlangt, und warnt, wenn deiner zu früh abläuft.",
        p3: "Speichere das Ablaufdatum deines Passes unter Dokumente, und Packstork erinnert dich Monate vorher, wenn er für eine Reise zu kurz gilt oder bald abläuft. Nur du bekommst die Erinnerung.",
        p4: "„Beliebiges Dokument hinzufügen“ nimmt eine Buchung, Police, einen Beleg, ein Ticket oder einen Reisepass und findet die richtige Stelle. Du prüfst jedes vor dem Speichern, und eine Datei auf der falschen Seite kann auf die richtige umziehen.",
      },
      insurance: {
        title: "Versicherung",
        body: "Die Police jeder Person: Versicherer, Daten, Nummer, Kosten und Datei.",
        p1: "Lade die Police hoch, und Packstork liest Versicherer, Daten, Nummer und Prämie aus.",
        p2: "Über den Policen siehst du, wer noch nicht versichert ist oder nicht für die ganze Reise.",
      },
      emergency: {
        title: "Notfall",
        body: "Wen ihr auf der Reise anruft und was Helfende wissen sollten. Öffnet sich auch offline.",
        p1: "Die Nummern von Polizei, Rettungsdienst und Feuerwehr in jedem Land, direkt zum Antippen. Speichere deine Botschaft und trag die Notfallnummer deines Versicherers unter Versicherung ein.",
        p2: "Trag deine Allergien und medizinischen Hinweise ein, damit alle auf der Reise sie weitergeben können. Das ist freiwillig, und nur die Leute auf deinen Reisen sehen es.",
      },
      packing: {
        title: "Packen",
        body: "Deine Taschen und was hineinkommt, dazu eine gemeinsame Liste für die Gruppe.",
        p1: "Kleidungsvorschläge wählen Teile aus deinem Schrank passend zu Vorhersage und Tagesplänen und erklären, warum.",
        p2: "Die gemeinsame Liste ist für Dinge, die alle mitbringen sollten. Alle wählen, in welche ihrer Taschen ein Gegenstand kommt, und haken ihre eigene Kopie ab.",
        p3: "Für Dinge, die die Gruppe nur einmal braucht, wie ein Erste-Hilfe-Set, wählst du, wer sie mitbringt.",
        p4: "Speichere deine Taschen als Liste, etwa „Skiurlaub“, und füge sie auf jeder Reise zu einer Tasche hinzu. Deine gespeicherten Listen sind privat.",
      },
      todos: {
        title: "To-dos",
        body: "Was vor der Reise erledigt werden muss, wie eSIM oder Versicherung, mit Erinnerungen.",
        p1: "Ein To-do gilt für alle, und jede Person hakt ihr eigenes ab, oder für eine bestimmte Person.",
        p2: "Packstork erinnert alle, die es noch nicht erledigt haben, am Fälligkeitstag und mit zusätzlichen Erinnerungen auch früher, um 9:00 Uhr Ortszeit. Wer dann noch nicht fertig ist, bekommt am ersten Reisetag eine letzte Erinnerung.",
        p3: "Die Fälligkeit kann vor der Reise liegen oder an einem Reisetag, etwa das Museum an Tag 3 buchen.",
      },
    },
    yourAccount: "In deinem Konto",
    yourAccountBody: "Diese gehören dir und begleiten dich auf jede Reise.",
    account: {
      closet: {
        title: "Kleiderschrank",
        body: "Deine Kleidung und Ausrüstung, mit Temperaturen, Wetter und Aktivitäten für jedes Teil.",
        p1: "Dein Kleiderschrank begleitet dich auf jede Reise und liefert die Packvorschläge.",
      },
      documents: {
        title: "Dokumente",
        body: "Pässe, Ausweise und Führerscheine bleiben privat in deinem Konto.",
        p1: "Hänge ein Dokument nur an eine Reise an, wenn sie es braucht.",
      },
      notifications: {
        title: "Benachrichtigungen",
        body: "Die Glocke zeigt Reiseänderungen, neue Ausgaben, Einladungen und Flugupdates.",
        p1: "Schalte Push-Benachrichtigungen einmal im Panel ein, um sie auch bei geschlossenem Packstork zu bekommen. Jedes Gerät merkt sich das, und du kannst sie dort jederzeit ausschalten.",
        p2: "In deinem Profil wählst du, worüber du informiert wirst, schaltest eine Reise stumm oder bekommst abends eine Zusammenfassung.",
      },
      app: {
        title: "App installieren",
        body: "Füge Packstork zu deinem Startbildschirm oder Desktop hinzu – dann öffnet es sich wie jede andere App in einem eigenen Fenster.",
        p1: "Nutze App installieren auf deiner Profilseite. Auf dem iPhone tippst du in Safari auf Teilen und dann auf Zum Home-Bildschirm.",
        p2: "Ohne Verbindung zeigt die Offline-Seite weiterhin Reisen, die laufen oder in den nächsten zwei Wochen beginnen, mit Tagen, Unterkünften, Packlisten, Notfalldaten und angehängten Dokumenten.",
        p3: "Dort kannst du auch eine Ausgabe hinzufügen. Sie landet in der Reise, sobald du Packstork mit Verbindung öffnest.",
      },
      profile: {
        title: "Profil",
        body: "Dein Foto, deine Kontaktdaten, dein Heimatland und dein Design, dazu eine Liste deiner Reisen.",
        p1: "Schalte den Kalender-Feed ein, um Reisen, Flüge und Pläne in Google, Apple oder Outlook Kalender zu sehen.",
        p2: "Füge deine Pässe für die Einreiseregeln jeder Reise hinzu und dein PayPal.me, Bit oder PayBox, damit andere dir Geld zurückzahlen können.",
        p3: "Etwas funktioniert nicht? Öffne das Menü unter deinem Foto und tippe auf Problem melden.",
      },
    },
    readingTitle: "Dateien werden für dich gelesen.",
    readingBody: "Wo immer du ein Dokument, eine Police, einen Beleg, eine Buchungsbestätigung, ein Kleidungsfoto oder eine Excel-Tabelle hochlädst, füllt Packstork das Formular für dich aus. Prüfe es vor dem Speichern.",
    goToTrips: "Zu meinen Reisen",
  },
};

export default guide;
