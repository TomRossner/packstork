import type { LegalText } from "./types";

const de: LegalText = {
  updated: "Zuletzt aktualisiert am {date}",
  draft: "Entwurf zur Prüfung. Die markierten Stellen müssen noch ausgefüllt werden.",
  missing: { operator: "dein Name oder deine Firma", email: "Kontakt-E-Mail", country: "dein Land" },
  translationNote: "Dies ist eine Übersetzung. Bei Abweichungen gilt die englische Fassung, soweit das Gesetz es zulässt.",
  privacy: {
    title: "Datenschutzerklärung",
    description: "Was Packstork über dich speichert, wer sonst damit zu tun hat und wie du es löschen lässt.",
    intro:
      "Packstork speichert, was du und deine Gruppe eingeben, um eure Reise zu planen. Es gibt keine Werbung und keine externen Analyse- oder Tracking-Tools, und wir verkaufen deine Daten nicht. Wir führen aber selbst einfache Aufzeichnungen darüber, wie die App genutzt wird. Mehr dazu weiter unten.",
    sections: [
      {
        title: "Wer verantwortlich ist",
        body: [
          "Verantwortlich für Packstork und dafür, wie deine Daten verwendet werden, ist {operator} („Verantwortlicher“ im Sinne des europäischen Rechts). Bei Fragen oder Anliegen zu deinen Daten schreib an {email}.",
        ],
      },
      {
        title: "Was wir speichern",
        body: [
          [
            "<b>Dein Konto:</b> Name, E-Mail-Adresse und, falls du eines nutzt, dein Passwort in unkenntlicher (gehashter) Form. Bei der Registrierung fragen wir nach deinem Geburtsdatum, um zu prüfen, ob du alt genug bist. Bei der Registrierung per E-Mail fragen wir außerdem nach Geschlecht, Telefonnummer, Land, Stadt und Adresse.",
            "<b>Freiwillige Angaben:</b> ein Profilfoto, die Länder deiner Reisepässe, deine Allergien und medizinischen Hinweise und deine Angaben zu PayPal, Bit oder PayBox, damit andere dir Geld zurückzahlen können.",
            "<b>Deine Reisen:</b> Orte, Daten, Flüge, Unterkünfte, Transport, Aktivitäten, Kosten, wer wem etwas schuldet und wer gemeinsam abrechnet, To-dos, Packlisten und die E-Mail-Adressen, die du einlädst.",
            "<b>Abstimmungen und Kommentare innerhalb einer Reise:</b> die Fragen und Optionen, die du hinzufügst, was du anhakst und was du schreibst.",
            "<b>Mitreisende, die du ohne Konto hinzufügst,</b> etwa Kinder: der Name, den du angibst, wer für sie zahlt, Allergien, die du für sie einträgst, und ihr Anteil an Kosten, Sitzplätzen und Gepäck der Reise.",
            "<b>Dateien, die du hochlädst:</b> Reisepässe, Ausweise, Visa und andere Dokumente, Versicherungspolicen, Belege und Fotos aus dem Kleiderschrank, dazu Angaben wie Dokumentnummern und Ablaufdaten.",
            "<b>Was du Storbert fragst,</b> unseren KI-Reiseplaner und Assistenten, und was er antwortet.",
            "<b>Dein Tarif und deine Kontingente:</b> ob du Premium hast und wie viel du jeden Monat von deinem KI-Kontingent genutzt hast. Wenn du Premium kaufst, speichern wir auch den Code des Kaufs bei Google Play, seine Daten und ob er sich verlängert, aber nie deine Kartendaten. Außerdem halten wir fest, wie viel KI jede Anfrage gebraucht hat, um zu wissen, was sie kostet.",
            "<b>Stimmen zu geteilten Plänen:</b> der Name, den du angibst, die Pläne, die du auswählst, und dein Kommentar. Zum Abstimmen brauchst du kein Konto.",
            "<b>Wie du die App nutzt:</b> welche Bereiche du öffnest und was du dort tust, etwa einen Plan starten oder Kosten hinzufügen, mit einfachen Angaben wie der Art der Reise oder der Zahl der Reisenden. Was du eintippst, steht nie in diesen Aufzeichnungen.",
            "<b>Fehler und gemeldete Probleme:</b> wenn etwas nicht funktioniert, was fehlgeschlagen ist und auf welcher Art von Seite, ohne festzuhalten, bei wem. Wenn du ein Problem meldest, speichern wir deine Nachricht, die Art der Seite, auf der du warst, deinen Browser und deine Sprache, und dein Konto, wenn du angemeldet bist.",
            "<b>Technische Daten:</b> deine Sprache, Zeitzone und Auswahl der Benachrichtigungen, die Adresse, die uns dein Browser für Benachrichtigungen gibt, wenn du sie einschaltest, und Serverprotokolle mit deiner IP-Adresse, deinem Browser und den aufgerufenen Seiten.",
          ],
          "Einiges davon kann sensibel sein. Eine Police oder ein Beleg kann zum Beispiel etwas über deine Gesundheit verraten, und Allergien sind Gesundheitsdaten. Füge nur hinzu, was hier gespeichert werden soll.",
        ],
      },
      {
        title: "Anmeldung mit Google",
        body: [
          "Wenn du dich mit Google anmeldest, erhalten wir deinen Namen und deine E-Mail-Adresse und nutzen sie nur, um dein Konto anzulegen und dich anzumelden. Wir erhalten weder dein Google-Passwort noch Zugriff auf Gmail, Kalender, Drive oder deine Kontakte.",
        ],
      },
      {
        title: "Wofür wir sie nutzen",
        body: [
          [
            "<b>Um dir die App bereitzustellen, für die du dich registriert hast:</b> dein Konto, deine Reisen, Erinnerungen und das Teilen mit deiner Gruppe.",
            "<b>Damit alles sicher ist und funktioniert:</b> Protokolle, Backups und Grenzen für wiederholte Anmeldeversuche. Das ist unser berechtigtes Interesse.",
            "<b>Um sie zu verbessern:</b> Wir sehen uns an, welche Bereiche genutzt werden, was fehlschlägt und was gemeldet wird. Das ist unser berechtigtes Interesse. Du kannst widersprechen, indem du an {email} schreibst.",
            "<b>Weil du dich dafür entschieden hast:</b> Benachrichtigungen und die freiwilligen Angaben oben. Du kannst Benachrichtigungen jederzeit ausschalten und diese Angaben jederzeit löschen.",
          ],
        ],
      },
      {
        title: "Wer sie sehen kann",
        body: [
          [
            "<b>Alle auf deiner Reise</b> sehen deinen Namen, dein Foto, deine Passländer, die Allergien und medizinischen Hinweise, die du eingetragen hast, die Zahlungsangaben, die du nicht ausgeblendet hast, und alles, was zur Reise hinzugefügt wurde, auch Dokumente, Belege, Kosten, Abstimmungen und Kommentare. Sie können auch die Taschen von Mitreisenden ohne Konto sehen und packen. Deine Telefonnummer, deine Privatadresse und dein Geburtsdatum sehen sie nicht.",
            "<b>Deine eigenen Dokumente, dein Kleiderschrank und deine gespeicherten Packlisten</b> sind privat. Ein Dokument, das du zu einer Reise hinzufügst, können alle auf dieser Reise öffnen.",
            "<b>Alle mit dem Familienlink einer Reise</b> sehen eine Seite nur zum Lesen, mit Vornamen, Orten, gebuchten Flügen und Unterkünften und den Tagesplänen. Mitreisende ohne Konto, Kosten, Dokumente, Notfalldaten, Notizen, Kommentare und Buchungsnummern fehlen dort. Admins der Reise können den Link abschalten.",
            "<b>Alle mit dem Link zur Abstimmung über einen Plan</b> sehen die Pläne, Preise und Daten, den Abreiseort, das Alter der Kinder und deinen Vornamen. Wer abgestimmt hat, sieht auch die Namen, Stimmen und Kommentare aller. Dein Budget und deine Notiz werden nicht gezeigt, ein Plan kann aber etwas aus der Notiz erwähnen. Du kannst den Link abschalten.",
            "<b>Alle mit deinem Kalenderlink</b> sehen die Termine darin. Behalte ihn also für dich.",
            "<b>Wer den Server betreibt,</b> hat technisch Zugriff auf gespeicherte Daten und nutzt ihn nur, um Probleme zu beheben, zu sehen, wie die App genutzt wird, deine Anliegen zu bearbeiten oder gesetzliche Pflichten zu erfüllen.",
          ],
        ],
      },
      {
        title: "Dienste, mit denen Packstork arbeitet",
        body: [
          "Jeder Dienst erhält nur, was er braucht:",
          [
            "<b>Hostinger</b> betreibt den Server mit Datenbank und Backups in Frankreich.",
            "<b>Cloudflare</b> speichert die Dateien, die du hochlädst, verschlüsselt in der Europäischen Union.",
            "<b>Resend</b> verschickt unsere E-Mails: die zu deinem Konto, etwa den Link zur Bestätigung deiner Adresse, die Probleme, die du uns meldest, und Einladungen zu Reisen. Eine Einladung geht an die Adresse, die du eingibst, mit deinem Namen sowie Name und Daten der Reise.",
            "<b>Neon</b> verbindet uns mit KI-Modellen von Google und Anthropic. Mehr dazu im nächsten Abschnitt.",
            "<b>Google</b> liefert Anmeldung, Karten, Ortssuche und Airline-Logos. Karten und Logos lädt dein Browser direkt, deshalb erhält Google deine IP-Adresse. Dafür gilt die <googlePrivacy>Datenschutzerklärung von Google</googlePrivacy>.",
            "<b>Google Play</b> nimmt die Zahlung entgegen, wenn du Premium in der Android-App kaufst, und sagt uns, ob das Abo bezahlt, gekündigt oder erstattet ist.",
            "<b>Tavily</b> erhält die Websuchen, die Storbert ausführt.",
            "<b>AeroDataBox (über RapidAPI)</b> erhält Flugnummern, Flughäfen und Daten. <b>Open-Meteo</b> erhält die Koordinaten eines Ortes und Daten. <b>Frankfurter</b> und eine über <b>jsDelivr</b> bereitgestellte Wechselkursliste erhalten Währungscodes und Daten. <b>DuckDuckGo</b> erhält den Namen einer Website, die du verlinkst, um ihr Symbol zu finden. Keiner dieser Dienste erfährt, wer du bist.",
            "<b>Der Hersteller deines Browsers,</b> etwa Google, Apple oder Mozilla, stellt Benachrichtigungen zu, wenn du sie einschaltest.",
          ],
          "Wenn du ein Kleidungsfoto über eine Webadresse hinzufügst, lädt dein Browser es von dieser Website. Einige dieser Unternehmen sitzen außerhalb deines Landes, auch in den USA, wo andere Datenschutzgesetze gelten können als bei dir.",
        ],
      },
      {
        title: "Wie KI eingesetzt wird",
        body: [
          [
            "<b>Dateien lesen:</b> Wenn du ein Ausweisdokument, eine Versicherungspolice, einen Beleg, ein Kleidungsfoto oder eine Datei für die Reisedokumente hinzufügst, kann die ganze Datei an ein KI-Modell gehen, das erkennt, worum es sich handelt, und das Formular für dich ausfüllt. Das gilt auch für Scans von Reisepässen und für Budget-Tabellen, die du importierst, sowie für Buchungsbestätigungen, die du hochlädst oder einfügst, samt Namen und Preisen darin. Die Bestätigung selbst speichert Packstork nicht, nur die Angaben, die du hinzufügst, außer die Datei wird bei den Reisedokumenten behalten. Bei „Beliebiges Dokument hinzufügen“ ist das ausgewählt, bis du es abwählst.",
            "<b>Planen:</b> Wenn Storbert eine Reise plant, erhält die KI die Reise, die du beschreibst. Wenn jemand Pläne in einer anderen Sprache öffnet, erhält die KI deren Text, um ihn zu übersetzen. Wenn du Storbert zu einer Reise fragst, erhält sie deine Frage, die Fragen und Antworten, auf die sie sich bezieht, sowie Orte, Daten, Pläne, Buchungen und Preise der Reise, das Wetter, die To-dos, die gemeinsame Packliste, das Budget, die Ausgabensummen nach Kategorie und die Arten und Daten der Versicherungen. Sie erhält die Zahl der Reisenden, aber weder Namen noch E-Mail-Adressen, außer jemand hat sie in einen Titel geschrieben. Sie erhält weder die eigenen Taschen noch Dokumente, Policendetails, Allergien, Stimmen oder Kommentare von irgendwem.",
            "<b>Packen:</b> Kleidungsvorschläge nutzen die Liste deines Kleiderschranks, das Wetter und deine Pläne.",
          ],
          "Die KI füllt nur Formulare aus und macht Vorschläge. Du entscheidest, was gespeichert wird, und sie trifft keine Entscheidungen über dich.",
        ],
      },
      {
        title: "Cookies und Speicher auf deinem Gerät",
        body: [
          "Wir nutzen Cookies, damit du angemeldet bleibst und um uns Sprache, Design und ein paar Anzeigeoptionen zu merken. Keines dient der Werbung. Auch dein Browser merkt sich einige Einstellungen und hält eine Offline-Kopie laufender oder bald beginnender Reisen samt ihren Dokumenten und ihrer Notfall-Seite bereit, mit den Allergien aller auf der Reise und deinen Packlisten. Offline hinzugefügte Ausgaben warten dort, bis sie gesendet werden. Diese Kopie wird beim Abmelden gelöscht. Melde dich auf gemeinsam genutzten Geräten also ab. Wenn du ohne Konto über einen Plan abstimmst, merkt sich ein Cookie deine Stimme etwa sechs Monate lang, damit du sie ändern kannst.",
        ],
      },
      {
        title: "Wie lange wir Daten aufbewahren",
        body: [
          [
            "<b>Dein Konto und deine Reisen:</b> bis du sie löschst. Was du löschst, verschwindet sofort aus der App.",
            "<b>Stimmen:</b> bis du deine entfernst oder der Plan neu erstellt oder gelöscht wird.",
            "<b>Hochgeladene Dateien:</b> bis du sie löschst oder ersetzt oder die Reise oder das Konto löschst, zu dem sie gehören.",
            "<b>Backups:</b> etwa zwei Wochen. So lange bleiben gelöschte Daten und Dateien dort noch erhalten.",
            "<b>Protokolle des Webservers:</b> etwa zwei Wochen.",
            "<b>Aufzeichnungen zur Nutzung und gemeldete Probleme:</b> ein Jahr. <b>Aufzeichnungen zu Fehlern:</b> 90 Tage, nachdem der Fehler zuletzt auftrat. Meldungen erreichen uns auch per E-Mail, daher kann eine Kopie in unserem Postfach bleiben.",
          ],
        ],
      },
      {
        title: "Dein Konto löschen",
        body: [
          "Du kannst dein Konto über das Menü in deinem Profil löschen. Reisen, die dir gehören, gehen an eine andere Person auf der Reise über, zusammen mit den Dokumenten und Policen, die du dort hinzugefügt hast. Ist sonst niemand auf einer Reise, wird sie gelöscht.",
          "Dein Profil, deine Dokumente, dein Kleiderschrank, deine Packlisten, gespeicherte Reisepläne, Fragen an den Assistenten, Aufzeichnungen zur Nutzung und gemeldete Probleme werden samt ihren Dateien gelöscht. Hast du Kosten mit anderen geteilt, bleiben diese Kosten erhalten, damit die Salden stimmen, unter dem Namen „Deleted traveler“ (gelöschte Person) und ohne deine Profilangaben. Auch deine Stimmen und Kommentare werden gelöscht. Fragen, die du der Gruppe gestellt hast, und Mitreisende, die du ohne Konto hinzugefügt hast, bleiben für die anderen auf der Reise.",
          "Hast du ein Premium-Abo, bitten wir Google Play, es zu beenden, und behalten bis dahin nur den Code des Kaufs bei Google.",
        ],
      },
      {
        title: "Deine Rechte",
        body: [
          "Die meisten deiner Daten kannst du in der App ansehen und ändern. Je nach Wohnort hast du vielleicht auch das Recht, eine Kopie zu erhalten, sie berichtigen oder löschen zu lassen, ihre Nutzung einzuschränken oder ihr zu widersprechen oder sie zu einem anderen Dienst mitzunehmen. Schreib an {email}, wir antworten innerhalb eines Monats. Du kannst dich auch bei der Datenschutzbehörde deines Landes beschweren.",
        ],
      },
      {
        title: "Sicherheit",
        body: [
          "Verbindungen sind verschlüsselt, Passwörter werden gehasht, und Dateien lassen sich nur von Personen öffnen, die sie sehen dürfen. Kein Dienst ist vollkommen sicher. Gefährdet ein Vorfall deine Daten, informieren wir dich und die Behörden, wie es das Gesetz verlangt.",
        ],
      },
      {
        title: "Kinder",
        body: [
          "Konten sind für Personen ab 16 Jahren. Das prüfen wir anhand des Geburtsdatums, das du bei der Registrierung angibst. Wenn du ein Kind zu deiner Reise hinzufügst oder dessen Angaben oder Dokumente, dann nur als Elternteil oder sorgeberechtigte Person oder mit deren Erlaubnis.",
        ],
      },
      {
        title: "Änderungen",
        body: [
          "Wenn sich diese Erklärung ändert, aktualisieren wir das Datum oben und informieren dich bei wichtigen Änderungen in der App oder per E-Mail. Siehe auch die <terms>Nutzungsbedingungen</terms>.",
        ],
      },
    ],
  },
  terms: {
    title: "Nutzungsbedingungen",
    description: "Die Regeln für die Nutzung von Packstork und was du davon erwarten kannst.",
    intro:
      "Diese Bedingungen sind eine Vereinbarung zwischen dir und {operator} über die Nutzung von Packstork. Wenn du ein Konto anlegst oder die App nutzt, stimmst du ihnen zu.",
    sections: [
      {
        title: "Was Packstork ist",
        body: [
          "Packstork hilft Gruppen, gemeinsam Reisen zu planen: Orte, Buchungen, Kosten, Dokumente und Packen. Die Nutzung ist kostenlos. Für das Planen mit Storbert, Fragen an ihn und das Lesen von Dateien durch KI gelten Monatskontingente, die Premium erhöht. Packstork ist weder Reisebüro noch Versicherung oder Bank. Es bucht keine Reisen, verkauft keine Versicherungen und überweist kein Geld.",
        ],
      },
      {
        title: "Premium",
        body: [
          "Premium ist ein freiwilliges Abo, das die Monatskontingente erhöht, die auf der Premium-Seite stehen. Wo es angeboten wird, kaufst du es in der Packstork-App für Android über Google Play. Es gilt nur für dein Konto, und was du in einem Monat nicht nutzt, wird nicht übertragen.",
          [
            "<b>Preis und Zahlung:</b> Google Play zeigt dir den Preis und wie oft du zahlst, bevor du bestätigst. Die Zahlung läuft nach den Bedingungen von Google Play.",
            "<b>Verlängerung:</b> Das Abo verlängert sich am Ende jedes Zeitraums von selbst, bis du kündigst. Kündigen kannst du jederzeit in Google Play unter deinen Abos. Danach behältst du Premium bis zum Ende des bezahlten Zeitraums. Die App zu löschen beendet das Abo nicht.",
            "<b>Erstattungen:</b> Beantrage eine Erstattung in Google Play oder schreib an {email}, wenn das nicht klappt. Eine Kündigung stoppt die nächste Zahlung, erstattet aber nicht die letzte. Gesetzliche Rechte, einen Kauf zu widerrufen oder dein Geld zurückzubekommen, behältst du.",
            "<b>Dein Konto löschen:</b> Das beendet auch das Abo, und die verbleibende Premium-Zeit verfällt.",
            "<b>Änderungen:</b> Wenn wir den Preis erhöhen oder Premium weniger enthält, sagen wir dir vorher Bescheid, damit du rechtzeitig kündigen kannst.",
          ],
        ],
      },
      {
        title: "Dein Konto",
        body: [
          [
            "Du musst mindestens 16 Jahre alt sein.",
            "Mach richtige Angaben und nutze eine E-Mail-Adresse, die dir gehört.",
            "Behalte dein Passwort für dich. Sag uns Bescheid, wenn du glaubst, dass jemand anderes dein Konto benutzt hat.",
            "Du kannst dein Konto jederzeit in deinem Profil löschen.",
          ],
        ],
      },
      {
        title: "Gemeinsam planen",
        body: [
          "Was du zu einer Reise hinzufügst, teilst du mit allen auf dieser Reise. Sie können vieles davon nutzen, ändern oder entfernen. Admins der Reise können Leute einladen und entfernen und den Familienlink teilen. Löschen kann die Reise nur, wer sie erstellt hat. Lade Leute ein, denen du vertraust, und überlege kurz, bevor du ein Dokument zu einer Reise hinzufügst.",
        ],
      },
      {
        title: "Was du hinzufügst",
        body: [
          "Deine Inhalte gehören dir. Du erlaubst uns, sie zu speichern, zu kopieren, zu verarbeiten und anzuzeigen, aber nur soweit es nötig ist, um Packstork für dich und deine Gruppe zu betreiben, wie in der <privacy>Datenschutzerklärung</privacy> beschrieben.",
          "Füge nur hinzu, was du teilen darfst. Hol dir die Erlaubnis, bevor du Dokumente oder persönliche Angaben einer anderen Person hinzufügst.",
        ],
      },
      {
        title: "Fairer Umgang",
        body: [
          "Bitte unterlasse Folgendes:",
          [
            "gegen Gesetze verstoßen oder etwas hochladen, das illegal oder schädlich ist oder anderen gehört und ohne deren Erlaubnis geteilt wird",
            "versuchen, auf Konten, Reisen oder Dateien zuzugreifen, die nicht mit dir geteilt sind",
            "den Dienst stören, seine Grenzen umgehen oder automatisiert Daten daraus sammeln",
            "damit Spam verschicken oder andere belästigen",
          ],
        ],
      },
      {
        title: "Vor der Reise prüfen",
        body: [
          "Flugzeiten, Wetter, Wechselkurse, Preise, Karten, Hinweise zu Visum und Einreise, Notrufnummern und KI-Vorschläge stammen aus anderen Quellen oder von automatischen Werkzeugen. Sie können falsch, unvollständig oder veraltet sein. Kläre alles Wichtige mit der Airline, deiner Unterkunft, deiner Versicherung oder der Botschaft des Landes, bevor du buchst oder losreist.",
          "Das gilt auch für Erinnerungen und für Angaben, die aus deinen Dateien gelesen wurden. Prüfe sie, und verlass dich nicht auf Packstork als einzige Kopie eines Dokuments oder einzige Erinnerung an eine Frist.",
        ],
      },
      {
        title: "Geld zwischen Reisenden",
        body: [
          "Salden zeigen, was deine Gruppe eingetragen hat. Zahlungen untereinander laufen außerhalb von Packstork, über Dienste wie PayPal, Bit oder PayBox und zu deren Bedingungen. Prüfe Person und Betrag, bevor du zahlst. Uneinigkeiten über Kosten klärt deine Gruppe unter sich.",
        ],
      },
      {
        title: "Dienste anderer Unternehmen",
        body: [
          "Packstork verlinkt und nutzt Dienste, auf die wir keinen Einfluss haben, etwa Buchungsseiten. Wenn du sie nutzt, gelten deren Bedingungen. Karten und Ortssuche kommen von Google. Wenn du sie nutzt, akzeptierst du also auch die <mapsTerms>Nutzungsbedingungen von Google Maps</mapsTerms> und die <googlePrivacy>Datenschutzerklärung von Google</googlePrivacy>.",
        ],
      },
      {
        title: "Verfügbarkeit und Änderungen der App",
        body: [
          "Wir bemühen uns, dass Packstork gut läuft, können aber nicht versprechen, dass es immer verfügbar und fehlerfrei ist oder jede Funktion behält. Falls wir es einstellen, versuchen wir, dir rechtzeitig Bescheid zu geben, damit du sichern kannst, was du brauchst.",
        ],
      },
      {
        title: "Ende des Zugangs",
        body: [
          "Wir können ein Konto sperren oder schließen, das gegen diese Bedingungen verstößt oder andere gefährdet. Wenn möglich, nennen wir dir den Grund, und du kannst uns schreiben, wenn du das für einen Fehler hältst.",
        ],
      },
      {
        title: "Unsere Verantwortung",
        body: [
          "Packstork wird so bereitgestellt, wie es ist. Soweit das Gesetz es zulässt, haften wir nicht für indirekte Schäden oder für Schäden wie verpasste Flüge, verweigerte Einreise, Buchungskosten oder Zahlungen zwischen Reisenden, die daraus entstehen, dass du dich auf die App verlässt.",
          "Nichts davon beschränkt eine Haftung, die gesetzlich nicht beschränkt werden darf, etwa für Betrug oder für Schäden durch grobe Fahrlässigkeit, oder nimmt dir Rechte, die du als Verbraucher hast.",
        ],
      },
      {
        title: "Recht und Streitfälle",
        body: [
          "Für diese Bedingungen gilt das Recht des folgenden Landes: {country}. Als Verbraucher behältst du außerdem den Schutz des Landes, in dem du lebst. Bitte schreib zuerst uns, damit wir versuchen können, die Sache zu klären.",
        ],
      },
      {
        title: "Änderungen und Kontakt",
        body: [
          "Wir können diese Bedingungen aktualisieren. Dann ändern wir das Datum oben und informieren dich in der App oder per E-Mail, bevor eine wichtige Änderung in Kraft tritt. Bist du nicht einverstanden, kannst du die Nutzung beenden und dein Konto löschen. Fragen? Schreib an {email}.",
        ],
      },
    ],
  },
};

export default de;
