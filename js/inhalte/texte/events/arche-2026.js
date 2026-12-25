// INHALT: Texte des Events „arche-2026“ (Arche Noah, ab 1.25.0), Teil von TEXTE.events (js/inhalte/texte/event.js).
// Platzhalter in {…} setzt das Spiel aus den Zeiten des Events ein (js/ansicht/eventtexte.js), z. B. {endeTag} → „29.12.“.
// Alle Texte Vorschlag Claude (Thema Arche Noah: Go Lukas 25.12.2026).
export default {
  titel: 'Arche Noah',
  abzeichen: 'Arche Noah {jahr}',
  knopf: 'Arche Noah',
  bald: { schild: '{startKurz} {startUhr}', titel: 'Arche Noah', text: 'Am {startWochentag}, {startTag} um {startUhr} Uhr legt die Arche an! 48 Stunden Tierpaare, Laternenlicht und Ölzweige – das Wasser geht zurück.', knopf: 'An Bord!' },
  sterne: 'Ölzweige',
  ministries: {
    archekapelle: 'Arche-Kapelle', segelbuehne: 'Segel-Bühne', zimmermannslager: 'Zimmermanns-Lager',
    logbuchkajuete: 'Logbuch-Kajüte', krippencafe: 'Futterkrippen-Café', tierpaarkreis: 'Tierpaar-Kreis',
  },
  leiste: { info: 'Event', rangliste: 'Rangliste' },
  countdown: { laeuft: (t) => `Noch ${t}`, bald: (t) => `Start in ${t}`, knopf: (t) => `noch ${t}` },
  zurueckSpiel: 'Zurück zum Spiel',
  quests: {
    titel: { stufen: 'Baue Ministries aus', spenden: 'Sammle Ölzweige', schlitten: 'Entlade den Elefanten' },
    belohnung: 'Geschenk geöffnet!',
  },
  schlitten: 'Elefant entladen',
  geschenk: { titel: 'Geschenk!', text: (n) => `+${n} Ölzweige`, ok: 'Danke!' },
  info: {
    titel: 'Arche Noah',
    absaetze: [
      'Die Flut ist vorbei, die Arche liegt am Ufer. 48 Stunden lang baut die Gemeinde neu auf – sammle Ölzweige und bring alle an Land!',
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
    ende: 'Das Event endet am {endeTag} um {endeUhr} Uhr. Übrige Ölzweige verfallen. Die Belohnung kannst du bis {belohnungBisTag} abholen.',
  },
  rangliste: {
    titel: 'Event-Rangliste',
    sterne: 'Ölzweige',
    vorbei: 'Die Rangliste ist ausgewertet.',
  },
  belohnung: {
    titel: 'Deine Event-Belohnung',
    text: (platz) => `Du bist auf Platz ${platz} gelandet!`,
    abholen: 'Abholen',
    abgeholt: 'Event-Belohnung abgeholt!',
    fehler: 'Das hat nicht geklappt. Versuch es gleich noch einmal.',
  },
  geschenkeAusEvent: 'Geschenke aus der Arche',
};
