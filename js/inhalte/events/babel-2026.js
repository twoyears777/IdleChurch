// INHALT: Kurz-Event „Turmbau zu Babel“ (ab 1.31.0, Wunsch Lukas 29.12.2026: neues 48-h-Event ab 30.12. 18 Uhr nach dem
// Arche-System, neues Thema, neue Quests als Minispiele; Thema B „Turmbau zu Babel“ = Wahl Lukas).
// Texte: js/inhalte/texte/events/babel-2026.js, Bilder: assets/events/babel/ + assets/deko/babel-*.webp (3D per Skript, werkzeuge/babel/).
// Ministry-Namen und Zahlen Vorschlag Claude (Zahlen 1:1 wie arche-2026.js); prüft der Balancing-Chat
// (docs/BALANCING-PRUEFEN.md). Schalter 'event:babel-2026' steht in js/inhalte/schalter.js auf AUS: Ankündigung erst,
// wenn Lukas ihn umlegt.
export default {
  id: 'babel-2026',
  bilder: 'babel',
  testStart: '2026-12-29T12:00:00+01:00', // Tester (Lukas) ab sofort zum Ausprobieren
  ankuendigungAb: '2026-12-29T12:00:00+01:00', // Ankündigungsknopf sofort, sobald der Schalter an ist
  start: '2026-12-30T18:00:00+01:00', // 24 h nach dem Ende der Arche
  ende: '2027-01-01T18:00:00+01:00',
  ranglisteEnde: '2027-01-01T18:00:00+01:00',
  belohnungBis: '2027-01-08T00:00:00+01:00', // eine Woche abholbar wie bei den anderen 48-h-Events
  ministries: [
    { id: 'turmtempel', bildVon: 'jugendgottesdienst' },  // gestufter Ziegelturm, oben noch im Bau
    { id: 'trommelterrasse', bildVon: 'lobpreis' },       // Ziegel-Podest unter dem Sonnensegel, Pauken und Harfe
    { id: 'baumeisterlager', bildVon: 'pfadfinder' },     // Zelt, Holzkran, Tisch mit Bauplan
    { id: 'tontafelstube', bildVon: 'bibel' },            // Lehmhaus mit Pult und großer Tontafel
    { id: 'fladenofen', bildVon: 'kirchencafe' },         // Kuppelofen und Tresen mit Fladenbrot
    { id: 'sprachenkreis', bildVon: 'jugendkreis' },      // Sitzkreis unterm Sonnenschirm, Sprechblasen voller Kauderwelsch
  ],
  // Baupreise und Kamel 1:1 wie arche-2026.js (gleiche Länge 48 h)
  bauenKosten: [0, 1.2e5, 1.5e6, 3e7, 4e8, 2.5e9],
  // Quests zum Selberspielen (Regeln js/logik/archequests.js + js/logik/turmstapeln.js, Zahlen Vorschlag Claude):
  // paare = Wimmelbild „Finde die Sprachpaare“, schlitten = Ziegelkörbe vom Kamel, stapeln = Minispiel „Bau den Turm höher“.
  // pauseMin = so lange nach dem Abholen ruht diese Quest-Art
  quests: [
    { art: 'paare', ziel: 3, pauseMin: 20 },
    { art: 'schlitten', ziel: 6 }, // = 2 Kamele mit je 3 Körben (wie die Elefanten der Arche)
    { art: 'stapeln', ziel: 10, pauseMin: 20 },
  ],
  questTruhe: { sterneMinuten: 15, sterneMin: 50 },
  elefantKisten: 3, // so oft antippen, bis das Kamel leer ist
  // Turm stapeln: je neue Etage Ziegel = Minuten Event-Ertrag nach Perfekt-Kette (0 = nicht perfekt, dann 1, 2, …).
  // Höchstens ziel Etagen je Runde (max. ca. 12 Min., wie die Laternen der Arche ca. 8 Min.).
  // Spielgefühl: startBreite (Anteil der Breite), tempo [erste, letzte Etage] in Breiten je Sekunde, toleranz = so nah ist „perfekt“,
  // rand = so weit (Anteil der Etagenbreite) schwingt die Etage über den Bildrand hinaus (größer = man kann auch früh ganz danebensetzen)
  stapeln: { startBreite: 0.6, tempo: [0.5, 1.05], toleranz: 0.025, rand: 0.45, minuten: [0.25, 0.5, 0.75, 1, 1.5], min: [3, 5, 8, 10, 15] },
  // Je abgeholter Quest kommt ein Stockwerk dazu, bei paare Stück springt die Turm-Truhe auf
  archeTruhe: { paare: 6, sterneMinuten: 60, sterneMin: 300 },
  // Wimmelbild: Bauleute, die dieselbe Sprache sprechen (je Paar zwei Figuren mit gleicher Kleidung, design/wimmelbild.js)
  wimmelTiere: ['maurer', 'ziegler', 'wasser', 'baecker', 'schreiber', 'musiker', 'toepfer', 'hirte', 'gaertner', 'seiler', 'zimmerer', 'fackel', 'koechin', 'haendler', 'waescher'],
  // Lastkamel (statt Elefant): alle abstandSek, bringt Ziegel = Minuten des Event-Ertrags
  schlitten: { abstandSek: 1200, sterneMinuten: 15, sterneMin: 100 },
  kalender: null,
  countdown: true,
  charaktere: [],
  truhe: null,
  // Rangliste wie Arche: Platz 1–3 je 3/2/1 zufällige epische Karten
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
