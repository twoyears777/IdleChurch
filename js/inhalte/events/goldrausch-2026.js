// INHALT: Kurz-Event „Goldrausch“ (ab 1.10.0, Wunsch Lukas 19.12.2026: „dringend ein Folgeevent, 48 h, morgen 18 Uhr, gleich
// ankündigen“). Thema Wildwest und Name „Goldrausch“ Lukas (Auswahl 19.12.2026); Bilder aus Canva wie Dschungel.
// Texte: js/inhalte/texte/events/goldrausch-2026.js, Bilder: assets/events/goldrausch/ (Canva 1.10.0, werkzeuge/goldrausch.py).
// Ministry-Namen, Gebäude und Zahlen Vorschlag Claude (1:1 wie dschungel-2026.js); Zahlen prüft der Balancing-Chat
// (docs/BALANCING-PRUEFEN.md). Schalter 'event:goldrausch-2026' steht in js/inhalte/schalter.js auf AUS: Ankündigung erst,
// wenn Lukas ihn umlegt (Ankündigung ab sofort möglich, Lukas: „gleich angekündigt“).
export default {
  id: 'goldrausch-2026',
  bilder: 'goldrausch',
  testStart: '2026-12-19T12:00:00+01:00', // Tester (Lukas) ab sofort zum Ausprobieren
  ankuendigungAb: '2026-12-19T12:00:00+01:00', // Ankündigungsknopf sofort, sobald der Schalter an ist
  start: '2026-12-21T18:00:00+01:00', // wie gewohnt 24 h nach dem Ende der Dschungel-Kirche (Lukas 19.12.2026)
  ende: '2026-12-23T18:00:00+01:00',
  ranglisteEnde: '2026-12-23T18:00:00+01:00',
  belohnungBis: '2026-12-30T00:00:00+01:00', // eine Woche abholbar wie bei den anderen 48-h-Events
  ministries: [
    { id: 'holzkapelle', bildVon: 'jugendgottesdienst' },   // Holzkapelle mit Glockenturm
    { id: 'saloonbuehne', bildVon: 'lobpreis' },            // Bühne mit Klavier, Banjo, Gitarre
    { id: 'planwagencamp', bildVon: 'pfadfinder' },         // Planwagen, Lagerfeuer, Zelt
    { id: 'sheriffbuero', bildVon: 'bibel' },               // Sheriff-Büro mit Bibel auf der Veranda
    { id: 'saloon', bildVon: 'kirchencafe' },               // Saloon mit Schwingtüren und Kaffee
    { id: 'wasserlochtaufe', bildVon: 'jugendkreis' },      // Wasserloch mit Steg und Windrad
  ],
  // Baupreise, Quests, Kutsche und Truhe 1:1 wie dschungel-2026.js / eisdisco-2026.js (gleiche Länge 48 h)
  bauenKosten: [0, 1.2e5, 1.5e6, 3e7, 4e8, 2.5e9],
  quests: [
    { art: 'stufen', ziel: 50 },
    { art: 'spenden', minuten: 30 },
    { art: 'schlitten', ziel: 2 },
  ],
  questTruhe: { sterneMinuten: 15, sterneMin: 50 },
  // Postkutsche (statt Jeep): alle abstandSek, bringt Goldnuggets = Minuten des Event-Ertrags
  schlitten: { abstandSek: 1200, sterneMinuten: 15, sterneMin: 100 },
  kalender: null,
  countdown: true,
  charaktere: [],
  truhe: null,
  // Rangliste wie Dschungel-Kirche (Lukas 15.12.2026): Platz 1–3 je 3/2/1 zufällige epische Karten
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
