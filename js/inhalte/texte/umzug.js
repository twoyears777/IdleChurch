// INHALT: Texte – Umzug auf idlechurch.de (ab 1.9.0, Wunsch Lukas 17.12.2026: „kurzer Hinweis dass wir das aus technischen
// gründen machen müssen um stabilität zu gewährleisten … und dass wir die spieler schritt für schritt durchguiden“).
// Teil von TEXTE (js/inhalte/texte.js). Alle Texte Vorschlag Claude. Ablauf: js/umzug.js.
export const TEXTE_UMZUG = {
  umzug: {
    schritt: (n) => `Schritt ${n} von 3`,
    adresse: 'idlechurch.de',

    // Alte Adresse: Ankündigung
    titel: 'Idle Church zieht um!',
    einleitung: 'Idle Church bekommt ein eigenes Zuhause: idlechurch.de',
    grund: 'Bisher läuft das Spiel über eine Entwickler-Plattform. Für die eigene Adresse stellen wir die Technik dahinter neu auf: Das macht Idle Church stabiler, Updates kommen zuverlässiger an und dein Spielstand ist besser geschützt.',
    schritteTitel: 'Wir führen dich Schritt für Schritt durch:',
    schritte: [
      'Wir packen deinen Spielstand ein – komplett, mit allen Karten, Erfolgen und deinem Konto.',
      'Du öffnest idlechurch.de – dein Spielstand ist sofort da.',
      'Du legst das neue Symbol auf deinen Home-Bildschirm. Fertig!',
    ],
    dauer: 'Dauert etwa 2 Minuten. Es geht nichts verloren – auch nicht, wenn du zwischendurch abbrichst.',
    dankHinweis: (n) => `Als Dankeschön bekommst du in der neuen App ${n} Segen.`,
    knopfJetzt: 'Jetzt umziehen',
    knopfSpaeter: 'Später',

    // Alte Adresse: Schritt 1 (einpacken)
    packen: 'Dein Spielstand wird eingepackt …',
    packenFehler: 'Das hat gerade nicht geklappt. Bist du mit dem Internet verbunden?',
    knopfNochmal: 'Nochmal versuchen',
    knopfZurueck: 'Zurück',

    // Alte Adresse: Schritt 2 (öffnen)
    bereitTitel: 'Ab auf idlechurch.de',
    bereitText: 'Dein Spielstand ist eingepackt. So geht es weiter:',
    // ab 1.9.2: genaue Schritte je nach Gerät ([teilen] = Teilen-Symbol, [safari] = Safari-Symbol)
    so: {
      'ios-app': [
        'Tipp unten auf „idlechurch.de öffnen“.',
        'idlechurch.de öffnet sich in einem Fenster über dieser App. Tipp dort unten rechts auf das Safari-Symbol [safari].',
        'In Safari: Teilen-Symbol [teilen] → „Zum Home-Bildschirm“ → „Hinzufügen“. Wir zeigen es dir dort nochmal.',
      ],
      ios: [
        'Tipp unten auf „idlechurch.de öffnen“ – es öffnet sich ein neuer Tab.',
        'Dort: Teilen-Symbol [teilen] → „Zum Home-Bildschirm“ → „Hinzufügen“. Wir zeigen es dir dort nochmal.',
      ],
      'android-app': [
        'Tipp unten auf „idlechurch.de öffnen“.',
        'Öffnet es sich in einem Fenster über dieser App? Dann tipp dort oben rechts auf ⋮ → „In Chrome öffnen“.',
        'In Chrome: ⋮ → „App installieren“ bzw. „Zum Startbildschirm hinzufügen“. Wir zeigen es dir dort nochmal.',
      ],
      android: [
        'Tipp unten auf „idlechurch.de öffnen“ – es öffnet sich ein neuer Tab.',
        'Dort: ⋮ oben rechts → „App installieren“ bzw. „Zum Startbildschirm hinzufügen“. Wir zeigen es dir dort nochmal.',
      ],
      computer: [
        'Tipp unten auf „idlechurch.de öffnen“ – es öffnet sich ein neuer Tab.',
        'Dort ist dein Spielstand sofort da. Ab jetzt spielst du dort weiter.',
      ],
    },
    wichtig: 'Wichtig: Der Umzug ist erst fertig, wenn das neue Symbol auf deinem Home-Bildschirm ist. Lösch dieses alte Symbol erst, wenn die neue App mit deinem Spielstand startet.',
    wichtigComputer: 'Wichtig: Spiel danach nur noch auf idlechurch.de weiter – am besten mit Lesezeichen.',
    knopfOeffnen: 'idlechurch.de öffnen',
    codeTitel: 'Dein Umzugs-Code',
    codeText: 'Öffnet sich nichts? Dann öffne Safari (bzw. deinen Browser), geh auf idlechurch.de und gib dort diesen Code ein.',
    knopfKopieren: 'Code kopieren',
    kopiert: 'Kopiert!',
    bereitWarten: 'Sobald dein Spielstand angekommen ist, merken wir das hier automatisch.',

    // Alte Adresse: abgeholt, aber noch nicht in der neuen App (ab 1.9.2)
    fastTitel: 'Fast geschafft!',
    fastText: 'Dein Spielstand ist auf idlechurch.de angekommen. Jetzt fehlt nur noch das neue Symbol auf deinem Home-Bildschirm:',
    fastWarten: 'Sobald die neue App deinen Spielstand hat, merken wir das hier automatisch.',
    knopfNeuEinpacken: 'Neuesten Stand nochmal einpacken',

    // Alte Adresse: hier gibt es keinen Spielstand (ab 1.9.2)
    leerTitel: 'Idle Church wohnt jetzt auf idlechurch.de',
    leerText: 'Hier gibt es keinen Spielstand zum Mitnehmen – du kannst direkt auf idlechurch.de loslegen.',
    leerKonto: 'Du hattest ein Konto? Dann log dich auf idlechurch.de in den Einstellungen ein.',

    // Alte Adresse: angekommen
    umgezogenTitel: 'Umzug geschafft!',
    umgezogenText: 'Dein Spielstand ist in der neuen App angekommen. Ab jetzt spielst du dort weiter.',
    loeschenTitel: 'Zum Schluss: dieses alte Symbol löschen',
    loeschen: [
      'Geh auf deinen Home-Bildschirm.',
      'Halte das alte Idle-Church-Symbol gedrückt.',
      'Tipp auf „App entfernen“ bzw. „Löschen“.',
    ],
    loeschenHinweis: 'Das neue Symbol hat ein anderes Bild – so erwischst du sicher das alte.',
    knopfZuNeu: 'Zu idlechurch.de',
    knopfHierWeiter: 'Doch hier weiterspielen',
    hierWeiterHinweis: 'Was du hier weiterspielst, kommt nicht mehr mit – dein Spielstand ist schon umgezogen.',

    // Neue Adresse: Spielstand holen
    holen: 'Dein Spielstand kommt an …',
    holenOffline: 'Keine Verbindung. Prüf kurz dein Internet und versuch es nochmal.',
    holenUnbekannt: 'Diesen Code kennen wir nicht (oder er ist abgelaufen). Prüf ihn nochmal – oder hol dir in der alten App einen neuen.',
    holenKaputt: 'Beim Auspacken ist etwas schiefgegangen. Geh nochmal in die alte App und tipp dort auf „Jetzt umziehen“.',
    fragenTitel: 'Welchen Spielstand willst du?',
    fragenText: 'Auf diesem Gerät gibt es auf idlechurch.de schon einen Spielstand.',
    standMit: (p) => `Mitgebrachter Stand · Prestige ${p}`,
    standHier: (p) => `Stand auf diesem Gerät · Prestige ${p}`,
    knopfMit: 'Mitgebrachten nehmen',
    knopfHier: 'Diesen hier behalten',
    bestaetigenTitel: 'Ist das dein Spielstand?',
    bestaetigenText: 'Mit diesem Link kommt ein Spielstand samt Konto mit. Übernimm ihn nur, wenn es dein eigener ist.',
    standKonto: (name, p) => `Konto ${name} · Prestige ${p}`,
    knopfJa: 'Ja, das ist meiner',
    knopfNein: 'Nein, nicht übernehmen',

    // Neue Adresse: Schritt 3 (Home-Bildschirm)
    installierenTitel: 'Aufs Home-Bildschirm',
    installierenText: 'Dein Spielstand ist da! Leg jetzt das neue Symbol auf deinen Home-Bildschirm – dann startet Idle Church wie gewohnt als App.',
    // ab 1.9.2: Seite ist im Fenster über der alten App offen (Link aus der alten Homebildschirm-App)
    fenster: {
      ios: 'Du bist noch im Fenster über der alten App – hier geht „Zum Home-Bildschirm“ nicht. Tipp zuerst unten rechts auf das Safari-Symbol [safari]. In Safari siehst du diese Seite wieder.',
      android: 'Du bist noch im Fenster über der alten App. Tipp zuerst oben rechts auf ⋮ → „In Chrome öffnen“. In Chrome siehst du diese Seite wieder.',
    },
    installierenWichtig: 'Wichtig: Erst mit dem neuen Symbol ist der Umzug fertig. Lösch das alte Symbol erst, wenn die neue App mit deinem Spielstand startet.',
    anleitung: {
      'ios-safari': [
        'Tipp unten auf das Teilen-Symbol [teilen]. Bei neueren iPhones steckt es hinter „•••“.',
        'Scroll etwas runter und tipp auf „Zum Home-Bildschirm“.',
        'Tipp oben rechts auf „Hinzufügen“.',
      ],
      'ios-anders': [
        'Aufs Home-Bildschirm geht es nur aus Safari – diese Seite ist gerade woanders offen.',
        'Tipp auf „Link kopieren“, öffne Safari und füg den Link oben in die Adresszeile ein.',
        'Dann: Teilen-Symbol [teilen] → „Zum Home-Bildschirm“ → „Hinzufügen“.',
      ],
      android: [
        'Tipp oben rechts auf die drei Punkte ⋮.',
        'Tipp auf „App installieren“ oder „Zum Startbildschirm hinzufügen“.',
        'Bestätige mit „Installieren“ bzw. „Hinzufügen“.',
      ],
      computer: [
        'Am Computer spielst du einfach hier im Browser weiter.',
        'Tipp: Setz dir ein Lesezeichen auf idlechurch.de.',
      ],
    },
    installierenCode: 'Zur Sicherheit: Tipp jetzt auf „Code kopieren“. Startet die neue App ohne deinen Spielstand, tipp dort auf „Einfügen“.',
    installiertText: 'Installiert! Öffne Idle Church jetzt über das neue Symbol auf deinem Startbildschirm.',
    iosKeinSafari: 'Kein Teilen-Symbol zu sehen? Dann tipp auf „In Safari öffnen“ (das Kompass-Symbol).',
    knopfInstallieren: 'App installieren',
    knopfLinkKopieren: 'Link kopieren',
    knopfImBrowser: 'Erst mal im Browser spielen',
    knopfComputerWeiter: 'Weiterspielen',

    // Neue Adresse: in der neuen App angekommen
    geschafftTitel: 'Willkommen im neuen Zuhause!',
    geschafftText: 'Alles ist umgezogen. Lösch jetzt noch das alte Idle-Church-Symbol, damit du nicht aus Versehen dort weiterspielst.',
    geschafftDank: (n) => `Als Dankeschön bekommst du gleich ${n} Segen!`,
    dankTitel: 'Danke fürs Umziehen!',
    knopfLos: 'Los geht\'s',

    // Neue Adresse: leere App (z. B. Code kam nicht mit)
    willkommenTitel: 'Willkommen bei Idle Church!',
    willkommenText: 'Hast du schon auf der alten Adresse gespielt? Dann gib hier deinen Umzugs-Code ein. Hast du ihn eben kopiert, tipp einfach auf „Einfügen“. Sonst zeigt ihn dir die alte App unter „Jetzt umziehen“.',
    eingabePlatzhalter: 'XXXX-XXXX',
    knopfEinfuegen: 'Einfügen',
    knopfCodeLos: 'Spielstand holen',
    codeFalsch: 'Der Code hat 8 Zeichen, z. B. K7MP-42QX.',
    loginHinweis: 'Du hattest ein Konto? Dann kannst du dich auch einfach in den Einstellungen einloggen.',
    knopfNeu: 'Ich bin neu – los geht\'s',
  },
};
