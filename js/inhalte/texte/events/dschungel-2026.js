// INHALT: Texte des Events „dschungel-2026“ (Dschungel-Kirche, ab 1.5.0), Teil von TEXTE.events (js/inhalte/texte/event.js).
// Platzhalter in {…} setzt das Spiel aus den Zeiten des Events ein (js/ansicht/eventtexte.js), z. B. {endeTag} → „20.12.“.
// Name „Dschungel-Kirche“ Lukas (15.12.2026), alle anderen Texte Vorschlag Claude.
export default {
  titel: 'Dschungel-Kirche',
  abzeichen: 'Dschungel-Kirche {jahr}',
  knopf: 'Dschungel-Kirche',
  bald: { schild: '{startKurz} {startUhr}', titel: 'Dschungel-Kirche', text: 'Am {startWochentag}, {startTag} um {startUhr} Uhr geht’s ab in den Dschungel! 48 Stunden Lianen, Trommeln und Bananen – sei dabei!', knopf: 'Bis dann!' },
  sterne: 'Bananen',
  ministries: {
    baumhauskapelle: 'Baumhaus-Kapelle', trommelkreis: 'Trommelkreis', safaricamp: 'Safari-Camp',
    expeditionshuette: 'Expeditionshütte', kokosbar: 'Kokos-Bar', wasserfalltaufe: 'Wasserfall-Taufe',
  },
  leiste: { info: 'Event', rangliste: 'Rangliste' },
  countdown: { laeuft: (t) => `Noch ${t}`, bald: (t) => `Start in ${t}`, knopf: (t) => `noch ${t}` },
  zurueckSpiel: 'Zurück zum Spiel',
  quests: {
    titel: { stufen: 'Baue Ministries aus', spenden: 'Sammle Bananen', schlitten: 'Lade den Jeep aus' },
    belohnung: 'Geschenk geöffnet!',
  },
  schlitten: 'Safari-Jeep ausladen',
  geschenk: { titel: 'Geschenk!', text: (n) => `+${n} Bananen`, ok: 'Danke!' },
  info: {
    titel: 'Dschungel-Kirche',
    absaetze: [
      'DSCHUNGEL-KIRCHE! 48 Stunden lang feiert die Gemeinde mitten im Urwald. Bau das Dschungel-Camp auf und sammle Bananen!',
      'Ende: {ranglisteTag} {ranglisteUhr} | Belohnung nach Platzierung',
    ],
    belohnungenTitel: 'Belohnungen der Rangliste',
    platz: (von, bis) => (bis === null ? 'Alle Teilnehmer' : von === bis ? `Platz ${von}` : `Platz ${von}–${bis}`),
    segen: (n) => `${n} Segen`,
    ultra: (n) => (n === 1 ? '1 zufällige ultra seltene Karte' : `${n} zufällige ultra seltene Karten`),
    episch: (n) => (n === 1 ? '1 zufällige epische Karte' : `${n} zufällige epische Karten`),
    karte: (n, name) => `${n}× ${name}`,
    je: (n) => `je ${n} Karten`,
    nurLogin: 'Für die Rangliste musst du eingeloggt sein.',
    endetIn: (tage, std) => (tage > 0 ? `Rangliste endet in ${tage} T ${std} Std` : `Rangliste endet in ${std} Std`),
    mal: (n) => `×${n}`,
    oder: (n) => `${n}×`,
    ende: 'Das Event endet am {endeTag} um {endeUhr} Uhr. Übrige Bananen verfallen. Die Belohnung kannst du bis {belohnungBisTag} abholen.',
  },
  rangliste: {
    titel: 'Event-Rangliste',
    sterne: 'Bananen',
    vorbei: 'Die Rangliste ist ausgewertet.',
  },
  belohnung: {
    titel: 'Deine Event-Belohnung',
    text: (platz) => `Du bist auf Platz ${platz} gelandet!`,
    abholen: 'Abholen',
    abgeholt: 'Event-Belohnung abgeholt!',
    fehler: 'Das hat nicht geklappt. Versuch es gleich noch einmal.',
  },
  geschenkeAusEvent: 'Geschenke aus der Dschungel-Kirche',
};
