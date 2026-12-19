// INHALT: Kurz-Event „Atlantis“ (ab 1.11.0, Wunsch Lukas 19.12.2026: nächstes 48-h-Event wie Goldrausch, 24 h nach dessen Ende).
// Thema Unterwasser (Vorschlag Claude), Name „Atlantis“ und Start Heiligabend 18 Uhr Lukas (Auswahl 19.12.2026).
// Texte: js/inhalte/texte/events/atlantis-2026.js, Bilder: assets/events/atlantis/ (Canva 1.11.0, werkzeuge/atlantis.py).
// Ministry-Namen, Gebäude und Zahlen Vorschlag Claude (1:1 wie goldrausch-2026.js); Zahlen prüft der Balancing-Chat
// (docs/BALANCING-PRUEFEN.md). Schalter 'event:atlantis-2026' steht in js/inhalte/schalter.js auf AUS: Ankündigung erst,
// wenn Lukas ihn umlegt.
export default {
  id: 'atlantis-2026',
  bilder: 'atlantis',
  testStart: '2026-12-19T12:00:00+01:00', // Tester (Lukas) ab sofort zum Ausprobieren
  ankuendigungAb: '2026-12-19T12:00:00+01:00', // Ankündigungsknopf sofort, sobald der Schalter an ist
  start: '2026-12-24T18:00:00+01:00', // 24 h nach dem Ende von Goldrausch (Lukas 19.12.2026: Heiligabend 18 Uhr ok)
  ende: '2026-12-26T18:00:00+01:00',
  ranglisteEnde: '2026-12-26T18:00:00+01:00',
  belohnungBis: '2027-01-02T00:00:00+01:00', // eine Woche abholbar wie bei den anderen 48-h-Events
  // ab 1.11.0 (Lukas 19.12.2026: „Fische statt Vögel“): unter Wasser fliegen keine Vögel (auch keine Nachtvögel),
  // stattdessen schwimmen Fische als Deko (design/eventwelt/atlantis.js, nicht sammelbar)
  keineVoegel: true,
  ministries: [
    { id: 'muschelkapelle', bildVon: 'jugendgottesdienst' }, // Kapelle aus einer Riesenmuschel
    { id: 'korallenbuehne', bildVon: 'lobpreis' },           // Bühne aus Korallen
    { id: 'tauchbasis', bildVon: 'pfadfinder' },             // Tauchstation mit Steg
    { id: 'schiffswrack', bildVon: 'bibel' },                // Wrack als Bibliothek mit Bibel
    { id: 'austerncafe', bildVon: 'kirchencafe' },           // Café in einer Auster
    { id: 'jonaswal', bildVon: 'jugendkreis' },              // Jonas Wal mit offenem Maul
  ],
  // Baupreise, Quests, U-Boot und Truhe 1:1 wie goldrausch-2026.js (gleiche Länge 48 h)
  bauenKosten: [0, 1.2e5, 1.5e6, 3e7, 4e8, 2.5e9],
  quests: [
    { art: 'stufen', ziel: 50 },
    { art: 'spenden', minuten: 30 },
    { art: 'schlitten', ziel: 2 },
  ],
  questTruhe: { sterneMinuten: 15, sterneMin: 50 },
  // U-Boot (statt Postkutsche): alle abstandSek, bringt Perlen = Minuten des Event-Ertrags
  schlitten: { abstandSek: 1200, sterneMinuten: 15, sterneMin: 100 },
  kalender: null,
  countdown: true,
  charaktere: [],
  truhe: null,
  // Rangliste wie Goldrausch/Dschungel-Kirche: Platz 1–3 je 3/2/1 zufällige epische Karten
  belohnungen: [
    { bis: 1, segen: 300, ultra: 0, episch: 3, je: 0 },
    { bis: 2, segen: 250, ultra: 0, episch: 2, je: 0 },
    { bis: 3, segen: 200, ultra: 0, episch: 1, je: 0 },
    { bis: 10, segen: 150, ultra: 0, je: 0 },
    { bis: 50, segen: 100, ultra: 0, je: 0 },
    { bis: null, segen: 50, ultra: 0, je: 0 },
  ],
  abzeichen: false,
};
