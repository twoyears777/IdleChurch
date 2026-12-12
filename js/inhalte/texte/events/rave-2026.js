// INHALT: Texte des Events „rave-2026“ (ab 0.66.0 je Event eine Datei), Teil von TEXTE.events (js/inhalte/texte/event.js).
// Platzhalter in {…} setzt das Spiel aus den Zeiten des Events ein (js/ansicht/eventtexte.js), z. B. {endeTag} → „11.12.“.
// Ein wiederholtes Event (js/inhalte/events/*.js → vorlage) nimmt diese Texte, wenn es keine eigenen hat.
// Rave Night (ab 0.50.0, Wunsch Lukas 06.12.2026): Ministry-Namen Lukas, alle anderen Texte Vorschlag Claude.
export default {
  titel: 'Rave Night',
  abzeichen: 'Rave Night {jahr}',
  knopf: 'Rave Night',
  // Ankündigung vor dem Start (ab 0.50.0, Wunsch Lukas: Knopf für alle, Hinweis auf 18 Uhr) – Vorschlag Claude
  bald: { schild: '{startKurz} {startUhr}', titel: 'Rave Night', text: 'Die Rave Night startet am {startWochentag}, {startTag} um {startUhr} Uhr! 48 Stunden Party in der Kirche – sei dabei!', knopf: 'Bis gleich!' },
  sterne: 'Glowsticks',
  ministries: {
    djpult: 'DJ-Pult', lasershow: 'Lasershow', chillout: 'Chill-Out-Area', infostaende: 'Infostände',
    getraenkestand: 'Getränkestand', security: 'Security-Kontrolle',
  },
  leiste: { info: 'Event', rangliste: 'Rangliste' },
  countdown: { laeuft: (t) => `Noch ${t}`, bald: (t) => `Start in ${t}`, knopf: (t) => `noch ${t}` }, // ab 0.51.0, Vorschlag Claude
  zurueckSpiel: 'Zurück zum Spiel',
  quests: {
    titel: { stufen: 'Baue Ministries aus', spenden: 'Sammle Glowsticks', schlitten: 'Leere den Equipment-Van' },
    belohnung: 'Geschenk geöffnet!',
  },
  schlitten: 'Equipment-Van einsammeln',
  geschenk: { titel: 'Geschenk!', text: (n) => `+${n} Glowsticks`, ok: 'Danke!' },
  info: {
    titel: 'Rave Night',
    absaetze: [
      'RAVE NIGHT! 48 Stunden lang wird die Kirche zur Tanzfläche. Bau die Party auf und sammle Glowsticks!',
      'Ende: {ranglisteTag} {ranglisteUhr} | Belohnung nach Platzierung',
    ],
    belohnungenTitel: 'Belohnungen der Rangliste',
    platz: (von, bis) => (bis === null ? 'Alle Teilnehmer' : von === bis ? `Platz ${von}` : `Platz ${von}–${bis}`),
    segen: (n) => `${n} Segen`,
    ultra: (n) => (n === 1 ? '1 zufällige ultra seltene Karte' : `${n} zufällige ultra seltene Karten`), // ab 0.98.2 „zufällige“ (Wunsch Lukas)
    episch: (n) => (n === 1 ? '1 zufällige epische Karte' : `${n} zufällige epische Karten`), // ab 0.98.2 für Panel-Belohnungen
    je: (n) => `je ${n} Karten`,
    nurLogin: 'Für die Rangliste musst du eingeloggt sein.',
    endetIn: (tage, std) => (tage > 0 ? `Rangliste endet in ${tage} T ${std} Std` : `Rangliste endet in ${std} Std`),
    mal: (n) => `×${n}`,
    oder: (n) => `${n}×`,
    ende: 'Das Event endet am {endeTag} um {endeUhr} Uhr. Übrige Glowsticks verfallen. Die Belohnung kannst du bis {belohnungBisTag} abholen.',
  },
  rangliste: {
    titel: 'Event-Rangliste',
    sterne: 'Glowsticks',
    vorbei: 'Die Rangliste ist ausgewertet.',
  },
  belohnung: {
    titel: 'Deine Event-Belohnung',
    text: (platz) => `Du bist auf Platz ${platz} gelandet!`,
    abholen: 'Abholen',
    abgeholt: 'Event-Belohnung abgeholt!',
    fehler: 'Das hat nicht geklappt. Versuch es gleich noch einmal.',
  },
  geschenkeAusEvent: 'Geschenke aus der Rave Night',
};
