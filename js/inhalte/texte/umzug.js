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
    knopfJetzt: 'Jetzt umziehen',
    knopfSpaeter: 'Später',

    // Alte Adresse: Schritt 1 (einpacken)
    packen: 'Dein Spielstand wird eingepackt …',
    packenFehler: 'Das hat gerade nicht geklappt. Bist du mit dem Internet verbunden?',
    knopfNochmal: 'Nochmal versuchen',
    knopfZurueck: 'Zurück',

    // Alte Adresse: Schritt 2 (öffnen)
    bereitTitel: 'Ab auf idlechurch.de',
    bereitText: 'Dein Spielstand ist eingepackt. Tipp auf den Knopf – idlechurch.de öffnet sich und dein Spielstand ist sofort da.',
    knopfOeffnen: 'idlechurch.de öffnen',
    codeTitel: 'Dein Umzugs-Code',
    codeText: 'Öffnet sich nichts? Dann öffne Safari (bzw. deinen Browser), geh auf idlechurch.de und gib dort diesen Code ein.',
    knopfKopieren: 'Code kopieren',
    kopiert: 'Kopiert!',
    bereitWarten: 'Sobald dein Spielstand angekommen ist, merken wir das hier automatisch.',

    // Alte Adresse: angekommen
    umgezogenTitel: 'Umzug geschafft!',
    umgezogenText: 'Dein Spielstand ist auf idlechurch.de angekommen. Ab jetzt spielst du dort weiter.',
    loeschenTitel: 'Zum Schluss: dieses alte Symbol löschen',
    loeschen: [
      'Geh auf deinen Home-Bildschirm.',
      'Halte das alte Idle-Church-Symbol gedrückt.',
      'Tipp auf „App entfernen“ bzw. „Löschen“.',
    ],
    loeschenHinweis: 'Das neue Symbol hat ein anderes Bild – so erwischst du sicher das alte.',
    knopfZuNeu: 'Zu idlechurch.de',
    knopfNochmalUmziehen: 'Neuesten Stand nochmal mitnehmen',
    knopfHierWeiter: 'Doch hier weiterspielen',
    hierWeiterHinweis: 'Was du hier weiterspielst, kommt nicht von selbst mit – du kannst aber jederzeit nochmal umziehen.',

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

    // Neue Adresse: Schritt 3 (Home-Bildschirm)
    installierenTitel: 'Aufs Home-Bildschirm',
    installierenText: 'Dein Spielstand ist da! Leg jetzt das neue Symbol auf deinen Home-Bildschirm – dann startet Idle Church wie gewohnt als App.',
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
    installierenCode: 'Startet die neue App ohne deinen Spielstand? Dann gib dort diesen Code ein.',
    installiertText: 'Installiert! Öffne Idle Church jetzt über das neue Symbol auf deinem Startbildschirm.',
    iosKeinSafari: 'Kein Teilen-Symbol zu sehen? Dann tipp auf „In Safari öffnen“ (das Kompass-Symbol).',
    knopfInstallieren: 'App installieren',
    knopfLinkKopieren: 'Link kopieren',
    knopfImBrowser: 'Erst mal im Browser spielen',
    knopfComputerWeiter: 'Weiterspielen',

    // Neue Adresse: in der neuen App angekommen
    geschafftTitel: 'Willkommen im neuen Zuhause!',
    geschafftText: 'Alles ist umgezogen. Lösch jetzt noch das alte Idle-Church-Symbol, damit du nicht aus Versehen dort weiterspielst.',
    knopfLos: 'Los geht\'s',

    // Neue Adresse: leere App (z. B. Code kam nicht mit)
    willkommenTitel: 'Willkommen bei Idle Church!',
    willkommenText: 'Hast du schon auf der alten Adresse gespielt? Dann gib hier deinen Umzugs-Code ein – die alte App zeigt ihn dir unter „Jetzt umziehen“.',
    eingabePlatzhalter: 'XXXX-XXXX',
    knopfEinfuegen: 'Einfügen',
    knopfCodeLos: 'Spielstand holen',
    codeFalsch: 'Der Code hat 8 Zeichen, z. B. K7MP-42QX.',
    loginHinweis: 'Du hattest ein Konto? Dann kannst du dich auch einfach in den Einstellungen einloggen.',
    knopfNeu: 'Ich bin neu – los geht\'s',
  },
};
