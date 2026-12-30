// INHALT: Kurz-Event „Durchs Rote Meer“ (ab 1.34.0, Wunsch Lukas 30.12.2026: drei weitere Events nach Jona, gleiches Prinzip,
// je neues Thema und eigene Quests). Thema, Ministry-Namen und Minispiele Vorschlag Claude. Texte: js/inhalte/texte/events/rotesmeer-2027.js,
// Bilder: assets/events/rotesmeer/ + assets/deko/rotesmeer-*.webp (3D per Skript, werkzeuge/rotesmeer/). Baupreise, Rangliste und
// Fahrzeug 1:1 wie babel-2026.js; Minispiel-Zahlen Vorschlag Claude, prüft der Balancing-Chat (docs/BALANCING-PRUEFEN.md).
// Schalter 'event:rotesmeer-2027' steht in js/inhalte/schalter.js auf AUS.
export default {
  id: 'rotesmeer-2027',
  bilder: 'rotesmeer',
  testStart: '2026-12-30T12:00:00+01:00',
  ankuendigungAb: '2027-01-16T18:00:00+01:00', // Ankündigungsknopf ab dem Ende von Kana (sobald der Schalter an ist): nie mehrere Ankündigungen auf einmal
  start: '2027-01-17T18:00:00+01:00', // 24 h nach dem Ende von Kana
  ende: '2027-01-19T18:00:00+01:00',
  ranglisteEnde: '2027-01-19T18:00:00+01:00',
  belohnungBis: '2027-01-26T00:00:00+01:00',
  ministries: [
    { id: 'stiftszelt', bildVon: 'jugendgottesdienst' }, // großes Zelt der Begegnung mit Vorhängen
    { id: 'paukenbuehne', bildVon: 'lobpreis' },         // Mirjams Bühne mit Pauken (2. Mose 15,20)
    { id: 'wuestenlager', bildVon: 'pfadfinder' },       // Zelte, Lagerfeuer, Wasserschläuche
    { id: 'gesetzesfels', bildVon: 'bibel' },            // Felsen mit den zwei Steintafeln
    { id: 'mannastand', bildVon: 'kirchencafe' },        // Stand mit Manna-Körben und Krügen
    { id: 'feuerkreis', bildVon: 'jugendkreis' },        // Sitzkreis um ein Feuer wie die Feuersäule
  ],
  bauenKosten: [0, 1.2e5, 1.5e6, 3e7, 4e8, 2.5e9],
  // meer = Minispiel „Teil das Meer!“, schlitten = Bündel vom Handkarren, wolke = Minispiel „Folge der Wolke“
  quests: [
    { art: 'meer', ziel: 40, pauseMin: 20 },
    { art: 'schlitten', ziel: 6 }, // = 2 Handkarren mit je 3 Bündeln
    { art: 'wolke', ziel: 50, pauseMin: 20 },
  ],
  questTruhe: { sterneMinuten: 15, sterneMin: 50 },
  elefantKisten: 3,
  // Je abgeholter Quest kommt ein Gebot dazu; bei 10 (die zehn Gebote auf zwei Steintafeln, 2. Mose 20; 31,18) springt die Truhe auf. 10 Min. je Quest
  archeTruhe: { paare: 10, sterneMinuten: 100, sterneMin: 500 },
  // Teil das Meer!: Wellen wölben sich aus den Wasserwänden links und rechts zum Weg in der Mitte; nach außen wischen drückt sie
  // zurück. Erreicht eine Welle den Weg, kostet das ein Leben. Fische in der Welle zählen doppelt. tempo: tempo in Breiten je s,
  // abstand in s, gross = Anteil großer Wellen (zweimal wischen)
  meer: { leben: 3, stufen: [0, 5, 10, 20], minuten: 0.08, min: 1, fisch: 0.12, wisch: 0.06, vollNach: 40,
    tempo: { tempo: [0.1, 0.2], abstand: [1.5, 0.7], gross: [0, 0.3] } },
  // Folge der Wolke: Die Gruppe läuft der Wolkensäule nach, Finger lenkt nach links und rechts. Manna sammeln, Wachteln zählen
  // doppelt, Felsen, Dornen und Schlangen kosten ein Leben. folgen = wie schnell die Gruppe dem Finger folgt. tempo: tempo in
  // Bildhöhen je s, abstand in s, hindernis = Anteil Felsen/Dornen/Schlangen
  wolke: { leben: 3, stufen: [0, 5, 10, 20], minuten: 0.065, min: 1, wachtel: 0.1, folgen: 10, vollNach: 50,
    tempo: { tempo: [0.3, 0.5], abstand: [0.6, 0.36], hindernis: [0.3, 0.45] } },
  // Handkarren (statt Elefant/Kamel): alle abstandSek, bringt Manna = Minuten des Event-Ertrags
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
