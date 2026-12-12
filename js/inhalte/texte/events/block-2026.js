// INHALT: Texte des Events „block-2026“ (Dirt-Kirche, ab 0.90.0), Teil von TEXTE.events (js/inhalte/texte/event.js).
// Platzhalter in {…} setzt das Spiel aus den Zeiten des Events ein (js/ansicht/eventtexte.js), z. B. {endeTag} → „14.12.“.
// Name „Dirt-Kirche“ = Entscheidung Lukas (10.12.2026). Ministry-Namen und alle anderen Texte Vorschlag Claude.
export default {
  titel: 'Dirt-Kirche',
  abzeichen: 'Dirt-Kirche {jahr}',
  knopf: 'Dirt-Kirche',
  bald: { schild: '{startKurz} {startUhr}', titel: 'Dirt-Kirche', text: 'Am {startWochentag}, {startTag} um {startUhr} Uhr wird gebuddelt! 48 Stunden lang ist die Kirche aus Klötzchen – Schaufel mitbringen!', knopf: 'Bis dann!' },
  sterne: 'Klötzchen',
  ministries: {
    blockgottesdienst: 'Block-Gottesdienst', pixelband: 'Pixel-Band', baumeistercamp: 'Baumeister-Camp',
    bibelbibliothek: 'Bibel-Bibliothek', kloetzchencafe: 'Klötzchen-Café', werkbankkreis: 'Werkbank-Kreis',
  },
  leiste: { info: 'Event', rangliste: 'Rangliste' },
  countdown: { laeuft: (t) => `Noch ${t}`, bald: (t) => `Start in ${t}`, knopf: (t) => `noch ${t}` },
  zurueckSpiel: 'Zurück zum Spiel',
  quests: {
    titel: { stufen: 'Baue Ministries aus', spenden: 'Sammle Klötzchen', schlitten: 'Halte die Lore an' },
    belohnung: 'Geschenk geöffnet!',
  },
  schlitten: 'Lore anhalten',
  geschenk: { titel: 'Geschenk!', text: (n) => `+${n} Klötzchen`, ok: 'Danke!' },
  info: {
    titel: 'Dirt-Kirche',
    absaetze: [
      'DIRT-KIRCHE! 48 Stunden lang ist alles aus Klötzchen. Bau die Ministries Block für Block auf und sammle Klötzchen!',
      'Unterwegs gibt es viel zu entdecken – schau dich auf der Karte um. Manche sind gut versteckt.',
      'Ende: {ranglisteTag} {ranglisteUhr} | Belohnung nach Platzierung',
    ],
    belohnungenTitel: 'Belohnungen der Rangliste',
    platz: (von, bis) => (bis === null ? 'Alle Teilnehmer' : von === bis ? `Platz ${von}` : `Platz ${von}–${bis}`),
    segen: (n) => `${n} Segen`,
    ultra: (n) => (n === 1 ? '1 zufällige ultra seltene Karte' : `${n} zufällige ultra seltene Karten`), // ab 0.98.2 „zufällige“ (Wunsch Lukas)
    episch: (n) => (n === 1 ? '1 zufällige epische Karte' : `${n} zufällige epische Karten`),
    karte: (n, name) => `${n}× ${name}`,
    je: (n) => `je ${n} Karten`,
    nurLogin: 'Für die Rangliste musst du eingeloggt sein.',
    endetIn: (tage, std) => (tage > 0 ? `Rangliste endet in ${tage} T ${std} Std` : `Rangliste endet in ${std} Std`),
    mal: (n) => `×${n}`,
    oder: (n) => `${n}×`,
    ende: 'Das Event endet am {endeTag} um {endeUhr} Uhr. Übrige Klötzchen zerbröseln zu Dirt. Die Belohnung kannst du bis {belohnungBisTag} abholen.',
  },
  rangliste: {
    titel: 'Event-Rangliste',
    sterne: 'Klötzchen',
    vorbei: 'Die Rangliste ist ausgewertet.',
  },
  belohnung: {
    titel: 'Deine Event-Belohnung',
    text: (platz) => `Du bist auf Platz ${platz} gelandet!`,
    abholen: 'Abholen',
    abgeholt: 'Event-Belohnung abgeholt!',
    fehler: 'Das hat nicht geklappt. Versuch es gleich noch einmal.',
  },
  geschenkeAusEvent: 'Geschenke aus der Dirt-Kirche',
};
