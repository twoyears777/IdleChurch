// INHALT: Texte des Events „kritzel-2026“ (Kritzel-Kirche, ab 0.83.0), Teil von TEXTE.events (js/inhalte/texte/event.js).
// Platzhalter in {…} setzt das Spiel aus den Zeiten des Events ein (js/ansicht/eventtexte.js), z. B. {endeTag} → „17.01.“.
// Ministry-Namen Lukas („erstmal ja“), alle anderen Texte Vorschlag Claude.
export default {
  titel: 'Kritzel-Kirche',
  abzeichen: 'Kritzel-Kirche {jahr}',
  knopf: 'Kritzel-Kirche',
  bald: { schild: '{startKurz} {startUhr}', titel: 'Kritzel-Kirche', text: 'Am {startWochentag}, {startTag} um {startUhr} Uhr wird gekritzelt! 48 Stunden malt Kritzel-Kalle die Kirche bunt – sei dabei!', knopf: 'Bis dann!' },
  sterne: 'Buntstifte',
  ministries: {
    kreidegottesdienst: 'Kreide-Gottesdienst', malgruppe: 'Malgruppe', bastelzelt: 'Bastelzelt',
    kritzelbibel: 'Kritzel-Bibel', comiccafe: 'Comic-Café', papierfliegerclub: 'Papierflieger-Club',
  },
  leiste: { info: 'Event', rangliste: 'Rangliste' },
  countdown: { laeuft: (t) => `Noch ${t}`, bald: (t) => `Start in ${t}`, knopf: (t) => `noch ${t}` },
  zurueckSpiel: 'Zurück zum Spiel',
  quests: {
    titel: { stufen: 'Baue Ministries aus', spenden: 'Sammle Buntstifte', schlitten: 'Fang den Papierflieger' },
    belohnung: 'Geschenk geöffnet!',
  },
  schlitten: 'Papierflieger fangen',
  geschenk: { titel: 'Geschenk!', text: (n) => `+${n} Buntstifte`, ok: 'Danke!' },
  info: {
    titel: 'Kritzel-Kirche',
    absaetze: [
      'KRITZEL-KIRCHE! 48 Stunden lang ist alles nur gezeichnet. Bau die Ministries auf, mal sie bunt und sammle Buntstifte!',
      'Nur jetzt in den Truhen: Kritzel-Kalle – seine Karte hat er selbst gemalt.',
      'Ende: {ranglisteTag} {ranglisteUhr} | Belohnung nach Platzierung',
    ],
    belohnungenTitel: 'Belohnungen der Rangliste',
    platz: (von, bis) => (bis === null ? 'Alle Teilnehmer' : von === bis ? `Platz ${von}` : `Platz ${von}–${bis}`),
    segen: (n) => `${n} Segen`,
    ultra: (n) => (n === 1 ? '1 zufällige ultra seltene Karte' : `${n} zufällige ultra seltene Karten`), // ab 0.98.2 „zufällige“ (Wunsch Lukas)
    episch: (n) => (n === 1 ? '1 zufällige epische Karte' : `${n} zufällige epische Karten`), // ab 0.83.0, Vorschlag Claude
    karte: (n, name) => `${n}× ${name}`,
    je: (n) => `je ${n} Karten`,
    nurLogin: 'Für die Rangliste musst du eingeloggt sein.',
    endetIn: (tage, std) => (tage > 0 ? `Rangliste endet in ${tage} T ${std} Std` : `Rangliste endet in ${std} Std`),
    mal: (n) => `×${n}`,
    oder: (n) => `${n}×`,
    ende: 'Das Event endet am {endeTag} um {endeUhr} Uhr. Übrige Buntstifte verfallen. Die Belohnung kannst du bis {belohnungBisTag} abholen.',
  },
  rangliste: {
    titel: 'Event-Rangliste',
    sterne: 'Buntstifte',
    vorbei: 'Die Rangliste ist ausgewertet.',
  },
  belohnung: {
    titel: 'Deine Event-Belohnung',
    text: (platz) => `Du bist auf Platz ${platz} gelandet!`,
    abholen: 'Abholen',
    abgeholt: 'Event-Belohnung abgeholt!',
    fehler: 'Das hat nicht geklappt. Versuch es gleich noch einmal.',
  },
  geschenkeAusEvent: 'Geschenke aus der Kritzel-Kirche',
};
