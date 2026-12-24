// INHALT: Texte – Rangliste, Profil, Einstellungen, Konto.
// Teil von TEXTE (js/inhalte/texte.js). Nur hier Texte ändern, nirgends sonst.

export const TEXTE_KONTO = {
  // Rangliste (ab 0.12.0, Wunsch Lukas): nur Name und Prestige. Platzhalter-Texte, Lukas kann sie ändern.
  rangliste: {
    titel: 'Rangliste',
    knopf: 'Rangliste', // kleiner Text unter dem Symbol oben in der Kopfzeile
    laedt: 'Rangliste wird geladen …',
    fehler: 'Die Rangliste ist gerade nicht erreichbar. Versuch es später nochmal.',
    leer: 'Noch niemand in der Rangliste.',
    // ab 0.21.0: Eintrag nur mit Login (Wortlaut Lukas)
    ohneName: 'Logg dich kostenlos ein um dein Spielstand zu sichern und im Highscore aufzutauchen!',
    zuEinstellungen: 'Einloggen',
    platz: (n) => `${n}.`,
    du: (name) => `${name} (du)`,
    name: 'Name',
    prestige: 'Prestige',
    reiter: { prestige: 'Prestige', koop: 'Koop' }, // ab 0.89.1: Tabs, „Koop“ nur mit Schalter multiplayer
    schliessen: 'Schließen',
  },

  // Profil-Karte in der Rangliste (ab 0.34.0, Wunsch Lukas: kompakt, beste Karten, 2–3 Statistiken). Texte: Vorschlag Claude.
  profil: {
    laedt: 'Profil wird geladen …',
    fehler: 'Das Profil ist gerade nicht erreichbar. Versuch es später nochmal.',
    platz: (n) => `Platz ${n} in der Rangliste`,
    platzDu: (n) => `Platz ${n} in der Rangliste – das bist du`,
    prestige: 'Prestige',
    stufen: 'Ministry-Stufen',
    charaktere: 'Charaktere',
    besteKarten: 'Beste Karten',
    abzeichen: { 67: '67' }, // ab 0.52.4 (Wunsch Lukas): Dankeschön-Abzeichen, Zeichen einzeln animiert
    keineKarten: 'Noch keine Karten gesammelt.',
    vogelbuch: 'Vogelbuch ansehen', // ab 0.64.0 (Wunsch Lukas), Wortlaut Vorschlag Claude
    vogelbuchStand: (n, gesamt) => `${n}/${gesamt}`,
    // ab 0.82.0 (Wunsch Lukas 10.12.2026): eigene Profil-Karte gestalten. Wortlaut Vorschlag Claude.
    lieblingskarten: 'Lieblingskarten',
    gestalten: 'Karte gestalten',
    hintergrund: 'Hintergrund',
    hintergruende: { '': 'Standard', pergament: 'Pergament', kirchenfenster: 'Kirchenfenster', sternennacht: 'Sternennacht', wiese: 'Wiese', eisdisco: 'Eisdisco', rave: 'Rave Night', dreieinigkeit: 'Dreieinigkeit', heiligenacht: 'Heilige Nacht' },
    gesperrt: (event) => `Beim Event „${event}“ mitspielen`,
    gesperrtSonder: { dreieinigkeit: 'Vereine bis 31.12. alle drei', heiligenacht: 'Krippe bis 26.12. füllen' }, // ab 1.0.0 (Vorschlag Claude)
    gesperrtLabel: (name, event) => `${name} – gesperrt. Beim Event „${event}“ mitspielen.`,
    lieblingskartenHinweis: (n) => `Tippe bis zu ${n} Karten an. Ohne Auswahl zeigt deine Karte die seltensten.`,
    keineEigenenKarten: 'Noch keine Karten gesammelt.',
    lieblingsvogel: 'Lieblingsvogel',
    keinVogel: 'Kein Vogel',
    keineVoegel: 'Noch keine Vögel entdeckt. Tippe fliegende Vögel an!',
    gewaehlt: (name) => `${name} – ausgewählt`,
    wolke: 'Andere Spieler sehen deine Karte so, sobald dein Spielstand in der Wolke gespeichert ist.',
  },

  // Einstellungen (ab 0.12.0, Wunsch Lukas)
  einstellungen: {
    titel: 'Einstellungen',
    schliessen: 'Schließen',
    nutzungsdaten: 'Nutzungsdaten teilen', // ab 0.25.0, Formulierung Lukas (Schalter, Standard an)
    musik: 'Musik', // ab 0.59.0 (Wunsch Lukas, Schalter, Standard aus)
    sounds: 'Sounds', // ab 0.59.0 (Wunsch Lukas, Schalter, Standard aus)
    teilen: 'Spiel teilen', // ab 0.84.0 (Vorschlag Claude), Schalter 'teilen'
    teilenText: 'Guck mal, ich hab da so ein Spiel entdeckt ....', // Wortlaut Lukas 10.12.2026; Link kommt dahinter
    teilenKopiert: 'Link kopiert', // ohne Teilen-Menü (Vorschlag Claude)
    teilenKopiertText: 'Jetzt einfach in eine Nachricht einfügen.',
    teilenGehtNicht: 'Teilen geht hier nicht',
    teilenGehtNichtText: 'Schick den Link zum Spiel einfach selbst weiter.',
    rechtliches: 'Rechtliches', // ab 0.85.0 (Wunsch Lukas): Link unten neben „Neuigkeiten“ → rechtliches/ (Impressum, Datenschutz, AGB)
  },

  // QR-Code scannen / Bonus-Codes (ab 0.93.0, Wunsch Lukas 11.12.2026). Texte Vorschlag Claude.
  codes: {
    knopf: 'QR-Code scannen',
    scanTitel: 'QR-Code scannen',
    scanHinweis: 'Halte die Kamera auf den QR-Code.',
    abbrechen: 'Abbrechen',
    eingeloest: 'Code eingelöst!', // Titel im Belohnungs-Fenster
    schon: 'Schon eingelöst',
    schonText: 'Diesen Code hast du schon benutzt.',
    abgelaufen: 'Code abgelaufen',
    abgelaufenText: 'Dieser Code gilt leider nicht mehr.',
    unbekannt: 'Unbekannter Code',
    unbekanntText: 'Mit diesem QR-Code kann das Spiel nichts anfangen.',
    keineKamera: 'Kamera geht nicht',
    keineKameraText: 'Erlaube den Kamera-Zugriff oder scanne den Code mit der Kamera-App.',
  },

  // Konto in den Einstellungen (ab 0.21.0, Wunsch Lukas). Einladung = Wortlaut Lukas, Rest Platzhalter (Vorschlag Claude).
  konto: {
    titel: 'Konto',
    einladung: 'Logg dich kostenlos ein um dein Spielstand zu sichern und im Highscore aufzutauchen!',
    mitPasswort: 'Mit Benutzername & Passwort',
    einloggen: 'Einloggen',
    registrieren: 'Neues Konto',
    benutzername: 'Benutzername',
    benutzernamePlatzhalter: 'Dein Benutzername',
    passwort: 'Passwort',
    passwortPlatzhalter: 'Mindestens 8 Zeichen',
    zurueck: 'Zurück',
    laedt: 'Einen Moment …',
    angemeldetAls: (name) => `Eingeloggt als ${name}`,
    gespeichertJetzt: 'Spielstand gerade gesichert',
    gespeichertVor: (min) => `Spielstand gesichert vor ${min} min`,
    nochNicht: 'Spielstand wird gleich gesichert',
    speichert: 'Spielstand wird gesichert …',
    offline: 'Offline – wird gesichert, sobald du wieder online bist',
    fehlerStatus: 'Sichern hat nicht geklappt. Versuch es später nochmal.',
    abmelden: 'Abmelden',
    frageTitel: 'Welchen Spielstand möchtest du behalten?',
    frageText: 'In deinem Konto ist schon ein Spielstand gespeichert. Der andere wird ersetzt.',
    dieses: 'Dieses Gerät',
    imKonto: 'Im Konto gespeichert',
    uebersicht: (prestige, karten, segen) => `Prestige ${prestige} · ${karten} Karten · ${segen} Segen`,
    behalten: 'Diesen behalten',
    // ab 0.56.0 (Wunsch Lukas, Texte Vorschlag Claude): Server-Sicherungen selbst zurückholen
    sicherungen: 'Sicherungen',
    sicherungenTitel: 'Sicherungen im Konto',
    sicherungenText: 'Hier kannst du einen früheren Spielstand zurückholen.',
    sicherungenLeer: 'Noch keine Sicherungen vorhanden.',
    sicherungPrestige: (prestige) => `Prestige ${prestige}`,
    sicherungWaehlen: 'Zurückholen',
    sicherungFrageTitel: 'Diesen Spielstand zurückholen?',
    sicherungFrageText: (datum, prestige) => `Stand vom ${datum} mit Prestige ${prestige}. Dein jetziger Spielstand wird ersetzt – er wird vorher gesichert und steht danach oben in der Liste.`,
    sicherungJa: 'Ja, zurückholen',
    zurueckgeholtTitel: 'Sicherung zurückgeholt',
    zurueckgeholtText: 'Dein früherer Spielstand ist jetzt wieder da.',
    // Meldungen (Codes aus js/system/wolke.js bzw. der Datenbank)
    meldungen: {
      name_kurz: 'Benutzername: mindestens 3 Zeichen',
      name_lang: 'Benutzername: höchstens 16 Zeichen',
      name_zeichen: 'Benutzername: nur Buchstaben, Ziffern, _ . -',
      name_ungueltig: 'Benutzername: 3–16 Zeichen, nur Buchstaben, Ziffern, _ . -',
      name_vergeben: 'Dieser Benutzername ist schon vergeben.',
      passwort_kurz: 'Passwort: mindestens 8 Zeichen',
      falsch: 'Benutzername oder Passwort stimmt nicht.',
      gesperrt: 'Zu viele Versuche. Versuch es später nochmal.',
      zu_oft: 'Zu viele Versuche. Versuch es später nochmal.',
      offline: 'Keine Verbindung. Versuch es später nochmal.',
      sitzung: 'Du wurdest abgemeldet. Bitte logg dich neu ein.',
      fehler: 'Das hat nicht geklappt. Versuch es später nochmal.',
      keine_sicherung: 'Diese Sicherung gibt es nicht mehr.', // ab 0.56.0
      einmal_am_tag: 'Du kannst nur einmal am Tag einen Spielstand zurückholen. Versuch es morgen nochmal.', // ab 0.58.2, Vorschlag Claude
    },
  },
};
