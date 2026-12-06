// INHALT: Kurz-Event „Rave Night“ (ab 0.50.0, Wunsch Lukas 06.12.2026): 48 Stunden, parallel zum Weihnachts-Event.
// Vorlage weihnachten-2026.js, ohne Adventskalender, ohne Event-Charaktere und ohne Event-Truhe (Lukas: Rangliste ja,
// keine Charaktere). Nur Werte, keine Logik. Texte: texte.js → events['rave-2026'], Bilder: assets/events/rave/.
// Ministry-Namen Lukas, Gebäude (bildVon) und alle Zahlen Vorschlag Claude; Zahlen prüft der Balancing-Chat
// (docs/BALANCING-PRUEFEN.md).
export default {
  id: 'rave-2026',
  bilder: 'rave',
  // Zeitraum (Lukas: „ab heute 18 Uhr, vielleicht etwas später“, 48 Stunden). Tester sehen es ab testStart.
  testStart: '2026-12-06T12:00:00+01:00',
  // ab 0.50.0 (Wunsch Lukas): Event-Knopf schon vorher für alle, mit Hinweis auf den Start (Ankündigung)
  ankuendigungAb: '2026-12-06T12:00:00+01:00',
  start: '2026-12-06T18:00:00+01:00',
  ende: '2026-12-08T18:00:00+01:00',
  ranglisteEnde: '2026-12-08T18:00:00+01:00', // Auswertung zum Ende (Vorschlag Claude)
  belohnungBis: '2026-12-15T00:00:00+01:00',  // Rangliste-Belohnung eine Woche abholbar (Vorschlag Claude)
  ministries: [
    { id: 'djpult', bildVon: 'jugendgottesdienst' },  // Boxen auf dem Dach
    { id: 'lasershow', bildVon: 'lobpreis' },         // Glashalle
    { id: 'chillout', bildVon: 'pfadfinder' },        // Zelt mit Lagerfeuer
    { id: 'infostaende', bildVon: 'bibel' },          // Haus mit Schild
    { id: 'getraenkestand', bildVon: 'kirchencafe' }, // Café mit Markise
    { id: 'security', bildVon: 'jugendkreis' },       // Scheune mit Tor
  ],
  // Baupreise der Plätze 1–6 in Glowsticks (Weihnachts-Kurve auf 48 h gestaucht, werkzeuge/event-simulation.mjs rave-2026)
  // ab 0.51.0 (Lukas: „in 1 Minute Ministry 4 und AUTO, sehr wegen den Quests“): Simulation MIT Quests und Van
  // (MIT=1 EVENT=rave-2026 node werkzeuge/event-simulation.mjs): Viel-Spieler P2 5 min · P3 1 h · P4 5 h · P5 14 h · P6 24 h;
  // Wenig-Spieler P2 5 min · P3 5 h · P4 12 h · P5 36 h · P6 nicht erreicht. Vorher 0/8e3/3e5/6e6/1e8/2e9 (ohne Quests gerechnet).
  bauenKosten: [0, 1.2e5, 1.5e6, 3e7, 4e8, 2.5e9],
  // Quests wie bei Weihnachten, ohne „Öffne Geschenke“ (kein Kalender); Van statt Schlitten
  quests: [
    { art: 'stufen', ziel: 50 },
    { art: 'spenden', minuten: 30 },
    { art: 'schlitten', ziel: 2 },
  ],
  questTruhe: { sterneMinuten: 15, sterneMin: 50 },
  // Equipment-Van (Nachbau Bibel-Karren): alle abstandSek, bringt Glowsticks = Minuten des Event-Ertrags
  schlitten: { abstandSek: 1200, sterneMinuten: 15, sterneMin: 100 },
  kalender: null, // kein Adventskalender
  countdown: true, // ab 0.51.0 (Wunsch Lukas): 48-h-Countdown unter den Quests und am Knopf im Hauptspiel
  charaktere: [],
  truhe: null,
  // Rangliste-Belohnungen (Lukas 06.12.2026: Platz 1 300 Segen + 3× Mose, Platz 2 250 + 1× Mose, Platz 3 200, dann absteigend;
  // Plätze 4–alle Vorschlag Claude). karten = feste Charakter-Karten { id: Anzahl }.
  belohnungen: [
    { bis: 1, segen: 300, ultra: 0, je: 0, karten: { mose: 3 } },
    { bis: 2, segen: 250, ultra: 0, je: 0, karten: { mose: 1 } },
    { bis: 3, segen: 200, ultra: 0, je: 0 },
    { bis: 10, segen: 150, ultra: 0, je: 0 },
    { bis: 50, segen: 100, ultra: 0, je: 0 },
    { bis: null, segen: 50, ultra: 0, je: 0 },
  ],
  abzeichen: false,
};
