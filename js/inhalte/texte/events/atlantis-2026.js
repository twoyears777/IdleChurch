// INHALT: Texte des Events „atlantis-2026“ (Atlantis, ab 1.11.0), Teil von TEXTE.events (js/inhalte/texte/event.js).
// Platzhalter in {…} setzt das Spiel aus den Zeiten des Events ein (js/ansicht/eventtexte.js), z. B. {endeTag} → „26.12.“.
// Name „Atlantis“ Lukas (19.12.2026), alle anderen Texte Vorschlag Claude.
export default {
  titel: 'Atlantis',
  abzeichen: 'Atlantis {jahr}',
  knopf: 'Atlantis',
  bald: { schild: '{startKurz} {startUhr}', titel: 'Atlantis', text: 'Am {startWochentag}, {startTag} um {startUhr} Uhr taucht die Gemeinde ab! 48 Stunden Korallen, U-Boot und Perlen – Luft anhalten!', knopf: 'Abtauchen!' },
  sterne: 'Perlen',
  ministries: {
    muschelkapelle: 'Muschel-Kapelle', korallenbuehne: 'Korallen-Bühne', tauchbasis: 'Tauchbasis',
    schiffswrack: 'Schiffswrack', austerncafe: 'Austern-Café', jonaswal: 'Jonas Wal',
  },
  leiste: { info: 'Event', rangliste: 'Rangliste' },
  countdown: { laeuft: (t) => `Noch ${t}`, bald: (t) => `Start in ${t}`, knopf: (t) => `noch ${t}` },
  zurueckSpiel: 'Zurück zum Spiel',
  quests: {
    titel: { stufen: 'Baue Ministries aus', spenden: 'Sammle Perlen', schlitten: 'Lade das U-Boot aus' },
    belohnung: 'Geschenk geöffnet!',
  },
  schlitten: 'U-Boot ausladen',
  geschenk: { titel: 'Geschenk!', text: (n) => `+${n} Perlen`, ok: 'Danke!' },
  info: {
    titel: 'Atlantis',
    absaetze: [
      'ATLANTIS! 48 Stunden lang feiert die Gemeinde auf dem Meeresgrund. Bau die versunkene Stadt auf und sammle Perlen!',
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
    ende: 'Das Event endet am {endeTag} um {endeUhr} Uhr. Übrige Perlen verfallen. Die Belohnung kannst du bis {belohnungBisTag} abholen.',
  },
  rangliste: {
    titel: 'Event-Rangliste',
    sterne: 'Perlen',
    vorbei: 'Die Rangliste ist ausgewertet.',
  },
  belohnung: {
    titel: 'Deine Event-Belohnung',
    text: (platz) => `Du bist auf Platz ${platz} gelandet!`,
    abholen: 'Abholen',
    abgeholt: 'Event-Belohnung abgeholt!',
    fehler: 'Das hat nicht geklappt. Versuch es gleich noch einmal.',
  },
  geschenkeAusEvent: 'Geschenke aus Atlantis',
};
