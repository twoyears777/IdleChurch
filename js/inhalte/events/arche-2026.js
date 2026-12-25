// INHALT: Kurz-Event „Arche Noah“ (ab 1.25.0, Wunsch Lukas 25.12.2026: neues 48-h-Event ab 27.12., grafisch richtig schön, ohne Canva).
// Thema: Go Lukas 25.12.2026, wuchtiger Comic-Look (Lukas: „typisch supercell“). Texte: js/inhalte/texte/events/arche-2026.js,
// Bilder: assets/events/arche/ + assets/deko/arche-*.webp (3D per Skript, werkzeuge/arche/).
// Ministry-Namen und Zahlen Vorschlag Claude (Zahlen 1:1 wie atlantis-2026.js); prüft der Balancing-Chat
// (docs/BALANCING-PRUEFEN.md). Schalter 'event:arche-2026' steht in js/inhalte/schalter.js auf AUS: Ankündigung erst,
// wenn Lukas ihn umlegt.
export default {
  id: 'arche-2026',
  bilder: 'arche',
  testStart: '2026-12-25T12:00:00+01:00', // Tester (Lukas) ab sofort zum Ausprobieren
  ankuendigungAb: '2026-12-25T12:00:00+01:00', // Ankündigungsknopf sofort, sobald der Schalter an ist
  start: '2026-12-27T18:00:00+01:00', // 24 h nach dem Ende von Atlantis
  ende: '2026-12-29T18:00:00+01:00',
  ranglisteEnde: '2026-12-29T18:00:00+01:00',
  belohnungBis: '2027-01-05T00:00:00+01:00', // eine Woche abholbar wie bei den anderen 48-h-Events
  ministries: [
    { id: 'archekapelle', bildVon: 'jugendgottesdienst' }, // die Arche mit Kapelle an Deck
    { id: 'segelbuehne', bildVon: 'lobpreis' },            // Bühne unter einem Segel mit Harfe und Trommeln
    { id: 'zimmermannslager', bildVon: 'pfadfinder' },     // Zelt, Schiffsrippen, Werkbank, Feuer
    { id: 'logbuchkajuete', bildVon: 'bibel' },            // Kajüte mit aufgeschlagener Bibel
    { id: 'krippencafe', bildVon: 'kirchencafe' },         // offener Stall mit Tresen
    { id: 'tierpaarkreis', bildVon: 'jugendkreis' },       // Rundstall mit Reetdach und zwei Schafen
  ],
  // Baupreise und Elefant 1:1 wie atlantis-2026.js (gleiche Länge 48 h)
  bauenKosten: [0, 1.2e5, 1.5e6, 3e7, 4e8, 2.5e9],
  // Quests zum Selberspielen (Wunsch Lukas 25.12.2026: „die sollen so spass machen“; Regeln js/logik/archequests.js, Zahlen Vorschlag Claude):
  // paare = Wimmelbild (je Runde ziel Tierpaare), schlitten = Kisten vom Elefanten, laternen = auf der Map anzünden.
  // pauseMin = so lange nach dem Abholen ruht diese Quest-Art
  quests: [
    { art: 'paare', ziel: 3, pauseMin: 20 },
    { art: 'schlitten', ziel: 6 }, // = 2 Elefanten mit je 3 Kisten (wie bisher 2 Elefanten)
    { art: 'laternen', ziel: 5, pauseMin: 20 },
  ],
  questTruhe: { sterneMinuten: 15, sterneMin: 50 },
  elefantKisten: 3, // so oft antippen, bis der Elefant leer ist
  // Laternen: je Laterne Ölzweige = Minuten Event-Ertrag nach Stelle in der Kette; Kette hält ketteSek
  laternen: { anzahl: 8, ketteSek: 8, minuten: [0.5, 1, 1.5, 2, 3], min: [5, 10, 15, 20, 30] },
  // Je abgeholter Quest geht ein Tierpaar an Bord, bei paare Stück springt die Arche-Truhe auf
  archeTruhe: { paare: 6, sterneMinuten: 60, sterneMin: 300 },
  wimmelTiere: ['affe', 'pinguin', 'schildkroete', 'fuchs', 'hase', 'schwein', 'flamingo', 'panda', 'krokodil', 'huhn', 'elefant', 'giraffe', 'zebra', 'loewe', 'schaf'],
  // Lastelefant (statt Elefant): alle abstandSek, bringt Ölzweige = Minuten des Event-Ertrags
  schlitten: { abstandSek: 1200, sterneMinuten: 15, sterneMin: 100 },
  kalender: null,
  countdown: true,
  charaktere: [],
  truhe: null,
  // Rangliste wie Atlantis/Goldrausch: Platz 1–3 je 3/2/1 zufällige epische Karten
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
