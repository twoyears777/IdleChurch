// INHALT: Kurz-Event „David gegen Goliath“ (ab 1.33.0, Wunsch Lukas 30.12.2026: drei neue 48-h-Events nach Babel, je 24 h Pause,
// eigener Look und eigene Minispiele, keine Charakterkarte). Texte: js/inhalte/texte/events/david-2027.js, Bilder:
// assets/events/david/ + assets/deko/david-*.webp (3D per Skript, werkzeuge/david/). Ministry-Namen Vorschlag Claude.
// Baupreise, Rangliste und Fahrzeug 1:1 wie babel-2026.js; Minispiel-Zahlen Vorschlag Claude, prüft der Balancing-Chat
// (docs/BALANCING-PRUEFEN.md). Schalter 'event:david-2027' steht in js/inhalte/schalter.js auf AUS: Ankündigung erst,
// wenn Lukas ihn umlegt.
export default {
  id: 'david-2027',
  bilder: 'david',
  testStart: '2026-12-30T12:00:00+01:00', // Tester (Lukas) ab sofort zum Ausprobieren
  ankuendigungAb: '2027-01-01T18:00:00+01:00', // Ankündigungsknopf ab dem Ende von Babel (sobald der Schalter an ist): nie mehrere Ankündigungen auf einmal
  start: '2027-01-02T18:00:00+01:00', // 24 h nach dem Ende von Babel
  ende: '2027-01-04T18:00:00+01:00',
  ranglisteEnde: '2027-01-04T18:00:00+01:00',
  belohnungBis: '2027-01-11T00:00:00+01:00', // eine Woche abholbar wie bei den anderen 48-h-Events
  ministries: [
    { id: 'zeltkapelle', bildVon: 'jugendgottesdienst' }, // großes Leinenzelt mit Fahnen
    { id: 'harfenhuegel', bildVon: 'lobpreis' },          // Hügel mit Davids Harfe unterm Olivenbaum
    { id: 'hirtenlager', bildVon: 'pfadfinder' },         // Hirtenzelt, Lagerfeuer, Stab und Tasche
    { id: 'psalmenfels', bildVon: 'bibel' },              // Felsen mit eingeritzten Psalmen und Schriftrolle
    { id: 'proviantzelt', bildVon: 'kirchencafe' },       // Proviant für die Brüder: Brot, Käse, geröstetes Korn (1. Sam 17,17)
    { id: 'schafpferch', bildVon: 'jugendkreis' },        // Steinpferch mit Schafen
  ],
  // Baupreise und Esel 1:1 wie babel-2026.js (gleiche Länge 48 h)
  bauenKosten: [0, 1.2e5, 1.5e6, 3e7, 4e8, 2.5e9],
  // Quests zum Selberspielen (Regeln js/logik/archequests.js + js/logik/minispiele.js): schleuder = Minispiel „Schleuder“,
  // schlitten = Proviantkörbe vom Esel, schafe = Minispiel „Schafe treiben“. pauseMin = so lange ruht die Quest nach dem Abholen
  quests: [
    { art: 'schleuder', ziel: 18, pauseMin: 20 }, // 18 statt 25 (Test Lukas 31.12.2026: „25 ist zu viel, eher 20 oder weniger“)
    { art: 'schlitten', ziel: 6 }, // = 2 Esel mit je 3 Körben (wie die Kamele bei Babel)
    { art: 'schafe', ziel: 18, pauseMin: 20 },
  ],
  questTruhe: { sterneMinuten: 15, sterneMin: 50 },
  elefantKisten: 3, // so oft antippen, bis der Esel leer ist
  // Je abgeholter Quest kommt ein Kieselstein in Davids Hirtentasche; bei 5 glatten Steinen (1. Samuel 17,40) springt die Truhe auf.
  // Ertrag je Stein wie bei Babel (60 Min. für 6 = 10 Min. je Quest)
  archeTruhe: { paare: 5, sterneMinuten: 50, sterneMin: 250 },
  // Minispiele (js/logik/minispiele.js): je Treffer minuten × Combo-Faktor Event-Ertrag (mindestens min × Faktor). Faktor = erreichte
  // Stufen der Combo (Treffer in Folge ohne Patzer). vollNach = nach so vielen Treffern einer Runde ist tempo beim zweiten Wert.
  // Schleuder: 5 glatte Steine = Leben; wurf = Tempo bei vollem Zug, schwere in Bildhöhen je s bzw. s²; goldene Krüge zählen doppelt.
  // tempo: anzahl Krüge gleichzeitig, bleiben = Sekunden, bis ein Krug wieder weg ist, bewegt/gold = Anteil wandernder/goldener Krüge
  schleuder: { steine: 5, stufen: [0, 5, 10, 15], minuten: 0.18, min: 3, wurf: 1.55, schwere: 1.45, neuSek: 0.6, vollNach: 25,
    tempo: { anzahl: [2, 3.4], bleiben: [5.5, 3], bewegt: [0, 0.5], gold: [0.1, 0.2] } },
  // Schafe treiben: folgen = wie schnell David dem Finger folgt, fluchtRadius/scheuchRadius in Breiten, fluchtTempo in Breiten je s,
  // trichter = so schnell (Breiten je s) laufen Schafe an der Pferchmauer entlang zum Tor.
  // tempo: schafe gleichzeitig auf der Wiese, wandern = Bummeltempo, raeuberSek = Abstand Löwe/Bär, raeuberTempo in Breiten je s
  schafe: { leben: 3, stufen: [0, 5, 10, 15], minuten: 0.18, min: 3, neuSek: 0.8, folgen: 9, fluchtRadius: 0.3, fluchtTempo: 0.55, scheuchRadius: 0.2, raeuberMax: 1, trichter: 0.25,
    vollNach: 25, tempo: { schafe: [3, 5], wandern: [0.04, 0.07], raeuberSek: [14, 7], raeuberTempo: [0.12, 0.2] } },
  // Esel (statt Elefant/Kamel): alle abstandSek, bringt Kiesel = Minuten des Event-Ertrags
  schlitten: { abstandSek: 1200, sterneMinuten: 15, sterneMin: 100 },
  kalender: null,
  countdown: true,
  charaktere: [],
  truhe: null,
  // Rangliste wie Babel: Platz 1–3 je 3/2/1 zufällige epische Karten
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
