// INHALT: Texte des Events „goldrausch-2026“ (Goldrausch, ab 1.10.0), Teil von TEXTE.events (js/inhalte/texte/event.js).
// Platzhalter in {…} setzt das Spiel aus den Zeiten des Events ein (js/ansicht/eventtexte.js), z. B. {endeTag} → „20.12.“.
// Name „Goldrausch“ Lukas (19.12.2026), alle anderen Texte Vorschlag Claude.
export default {
  titel: 'Goldrausch',
  abzeichen: 'Goldrausch {jahr}',
  knopf: 'Goldrausch',
  bald: { schild: '{startKurz} {startUhr}', titel: 'Goldrausch', text: 'Am {startWochentag}, {startTag} um {startUhr} Uhr bricht der Goldrausch aus! 48 Stunden Saloon, Postkutsche und Goldnuggets – sattel die Pferde!', knopf: 'Yeehaw!' },
  sterne: 'Goldnuggets',
  ministries: {
    holzkapelle: 'Holzkapelle', saloonbuehne: 'Saloon-Bühne', planwagencamp: 'Planwagen-Camp',
    sheriffbuero: 'Sheriff-Büro', saloon: 'Saloon', wasserlochtaufe: 'Wasserloch-Taufe',
  },
  leiste: { info: 'Event', rangliste: 'Rangliste' },
  countdown: { laeuft: (t) => `Noch ${t}`, bald: (t) => `Start in ${t}`, knopf: (t) => `noch ${t}` },
  zurueckSpiel: 'Zurück zum Spiel',
  quests: {
    titel: { stufen: 'Baue Ministries aus', spenden: 'Sammle Goldnuggets', schlitten: 'Lade die Postkutsche aus' },
    belohnung: 'Geschenk geöffnet!',
  },
  schlitten: 'Postkutsche ausladen',
  geschenk: { titel: 'Geschenk!', text: (n) => `+${n} Goldnuggets`, ok: 'Danke!' },
  info: {
    titel: 'Goldrausch',
    absaetze: [
      'GOLDRAUSCH! 48 Stunden lang feiert die Gemeinde im Wilden Westen. Bau die Goldgräberstadt auf und sammle Goldnuggets!',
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
    ende: 'Das Event endet am {endeTag} um {endeUhr} Uhr. Übrige Goldnuggets verfallen. Die Belohnung kannst du bis {belohnungBisTag} abholen.',
  },
  rangliste: {
    titel: 'Event-Rangliste',
    sterne: 'Goldnuggets',
    vorbei: 'Die Rangliste ist ausgewertet.',
  },
  belohnung: {
    titel: 'Deine Event-Belohnung',
    text: (platz) => `Du bist auf Platz ${platz} gelandet!`,
    abholen: 'Abholen',
    abgeholt: 'Event-Belohnung abgeholt!',
    fehler: 'Das hat nicht geklappt. Versuch es gleich noch einmal.',
  },
  geschenkeAusEvent: 'Geschenke aus dem Goldrausch',
};
