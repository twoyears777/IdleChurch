// INHALT: Kurz-Event „Jona und der große Fisch“ (ab 1.33.0, Wunsch Lukas 30.12.2026). Texte: js/inhalte/texte/events/jona-2027.js,
// Bilder: assets/events/jona/ + assets/deko/jona-*.webp (3D per Skript, werkzeuge/jona/). Ministry-Namen Vorschlag Claude.
// Baupreise, Rangliste und Fahrzeug 1:1 wie babel-2026.js; Minispiel-Zahlen Vorschlag Claude, prüft der Balancing-Chat
// (docs/BALANCING-PRUEFEN.md). Schalter 'event:jona-2027' in js/inhalte/schalter.js steht auf AUS: Ankündigung erst, wenn
// Lukas ihn umlegt.
export default {
  id: 'jona-2027',
  bilder: 'jona',
  testStart: '2026-12-30T12:00:00+01:00', // Tester (Lukas) ab sofort zum Ausprobieren
  ankuendigungAb: '2027-01-07T18:00:00+01:00', // Ankündigungsknopf ab dem Ende von Speisung (sobald der Schalter an ist): nie mehrere Ankündigungen auf einmal
  start: '2027-01-08T18:00:00+01:00', // 24 h nach dem Ende der Speisung
  ende: '2027-01-10T18:00:00+01:00',
  ranglisteEnde: '2027-01-10T18:00:00+01:00',
  belohnungBis: '2027-01-17T00:00:00+01:00',
  ministries: [
    { id: 'leuchtturmkapelle', bildVon: 'jugendgottesdienst' }, // Leuchtturm mit Kapelle am Fuß
    { id: 'glockensteg', bildVon: 'lobpreis' },                 // Steg mit Schiffsglocke und Muschel-Trommeln
    { id: 'netzflickerei', bildVon: 'pfadfinder' },             // Hütte mit Netzen, Bojen und Ruderbank
    { id: 'rizinuslaube', bildVon: 'bibel' },                   // Laube unter der Rizinusstaude (Jona 4,6)
    { id: 'kombuese', bildVon: 'kirchencafe' },                 // Schiffsküche mit Fischsuppe
    { id: 'walmaulkreis', bildVon: 'jugendkreis' },             // Sitzkreis im offenen Maul eines Wal-Gerippes aus Holz
  ],
  bauenKosten: [0, 1.2e5, 1.5e6, 3e7, 4e8, 2.5e9],
  // ladung = Minispiel „Ladung über Bord!“, schlitten = Fässer vom kleinen Wal, tauchen = Minispiel „Tauch ab!“
  quests: [
    { art: 'ladung', ziel: 30, pauseMin: 20 },
    { art: 'schlitten', ziel: 6 }, // = 2 Wale mit je 3 Fässern
    { art: 'tauchen', ziel: 50, pauseMin: 20 },
  ],
  questTruhe: { sterneMinuten: 15, sterneMin: 50 },
  elefantKisten: 3,
  // Je abgeholter Quest geht eine Sonne auf: Nach 3 Tagen und 3 Nächten im Fisch (Jona 2,1) springt die Truhe auf.
  // Ertrag je Sonne wie bei Babel (10 Min. je Quest)
  archeTruhe: { paare: 3, sterneMinuten: 30, sterneMin: 150 },
  // Ladung über Bord: schwere = Fall aufs Deck (Bildhöhen je s²), rutschen/reibung = wie stark Kisten bei Schräglage rutschen,
  // maxAnDeck = so viele Kisten verträgt das Deck, fassSek = so lange bis ein Fass verstaut ist. tempo: neigung in Bogenmaß,
  // abstand in s, fass = Anteil Fässer
  ladung: { leben: 3, stufen: [0, 5, 10, 20], minuten: 0.11, min: 2, schwere: 2.2, rutschen: 2.2, reibung: 1.5, maxAnDeck: 5, fassSek: 4, vollNach: 25,
    tempo: { neigung: [0.1, 0.22], abstand: [1.6, 0.85], fass: [0.2, 0.32] } },
  // Tauch ab!: abtauchen/auftrieb/bremsen = wie schnell der Fisch sinkt/steigt (Wasserhöhen je s²). tempo: tempo in Breiten je s,
  // abstand in s, hindernis = Anteil Netze/Felsen/Quallen statt Fischschwärmen
  tauchen: { leben: 3, stufen: [0, 5, 10, 20], minuten: 0.065, min: 1, abtauchen: 3.2, auftrieb: 2.4, bremsen: 2.2, vollNach: 40,
    tempo: { tempo: [0.28, 0.46], abstand: [1.5, 0.9], hindernis: [0.35, 0.55] } },
  // Kleiner Wal (statt Elefant/Kamel): alle abstandSek, bringt Fische = Minuten des Event-Ertrags
  schlitten: { abstandSek: 1200, sterneMinuten: 15, sterneMin: 100 },
  kalender: null,
  countdown: true,
  charaktere: [],
  truhe: null,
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
