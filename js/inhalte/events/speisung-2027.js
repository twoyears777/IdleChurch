// INHALT: Kurz-Event „Die Speisung der 5000“ (ab 1.33.0, Wunsch Lukas 30.12.2026: Thema statt Jericho, Wahl Lukas). Texte:
// js/inhalte/texte/events/speisung-2027.js, Bilder: assets/events/speisung/ + assets/deko/speisung-*.webp (3D per Skript,
// werkzeuge/speisung/). Ministry-Namen Vorschlag Claude. Baupreise, Rangliste und Fahrzeug 1:1 wie babel-2026.js; Minispiel-Zahlen
// Vorschlag Claude, prüft der Balancing-Chat (docs/BALANCING-PRUEFEN.md). Schalter 'event:speisung-2027' in js/inhalte/schalter.js
// steht auf AUS: Ankündigung erst, wenn Lukas ihn umlegt.
export default {
  id: 'speisung-2027',
  bilder: 'speisung',
  testStart: '2026-12-30T12:00:00+01:00', // Tester (Lukas) ab sofort zum Ausprobieren
  ankuendigungAb: '2027-01-04T18:00:00+01:00', // Ankündigungsknopf ab dem Ende von David (sobald der Schalter an ist): nie mehrere Ankündigungen auf einmal
  start: '2027-01-05T18:00:00+01:00', // 24 h nach dem Ende von David gegen Goliath
  ende: '2027-01-07T18:00:00+01:00',
  ranglisteEnde: '2027-01-07T18:00:00+01:00',
  belohnungBis: '2027-01-14T00:00:00+01:00',
  ministries: [
    { id: 'bergkanzel', bildVon: 'jugendgottesdienst' }, // Felsenkanzel am Hang mit Sonnensegel
    { id: 'uferbuehne', bildVon: 'lobpreis' },           // Holzbühne am Ufer mit Schilf und Laternen
    { id: 'fischerlager', bildVon: 'pfadfinder' },       // Netze, Räucherfeuer, umgedrehtes Boot
    { id: 'lehrstein', bildVon: 'bibel' },               // großer flacher Stein mit Schriftrollen
    { id: 'brotkorbstand', bildVon: 'kirchencafe' },     // Stand mit zwölf Körben voller Brote
    { id: 'deckenkreis', bildVon: 'jugendkreis' },       // bunte Picknickdecken im Kreis (Markus 6,39–40)
  ],
  bauenKosten: [0, 1.2e5, 1.5e6, 3e7, 4e8, 2.5e9],
  // brot = Minispiel „Brot brechen“, schlitten = Fischkörbe vom Boot, satt = Minispiel „Alle satt!“
  quests: [
    { art: 'brot', ziel: 60, pauseMin: 20 },
    { art: 'schlitten', ziel: 6 }, // = 2 Boote mit je 3 Körben
    { art: 'satt', ziel: 30, pauseMin: 20 },
  ],
  questTruhe: { sterneMinuten: 15, sterneMin: 50 },
  elefantKisten: 3,
  // Je abgeholter Quest kommt ein Teil in den Korb des Jungen: 5 Brote und 2 Fische (Johannes 6,9), bei 7 springt die Truhe auf.
  // Ertrag je Teil wie bei Babel (10 Min. je Quest)
  archeTruhe: { paare: 7, sterneMinuten: 70, sterneMin: 350 },
  // Brot brechen: teilen = so oft bricht ein Brot (2 = ganz → Hälften → Viertel, also 3 Treffer je Brot), Fische zählen doppelt
  // (Anteil fisch), Steine nicht treffen. schwere in Bildhöhen je s². tempo: tempo = Wurftempo, abstand in s, doppelt = Anteil
  // Würfe mit zwei Teilen, stein = Anteil Steine
  brot: { leben: 3, stufen: [0, 5, 10, 20], minuten: 0.055, min: 1, teilen: 2, schwere: 1.5, fisch: 0.12, vollNach: 45,
    tempo: { tempo: [0.85, 1.15], abstand: [1.3, 0.7], doppelt: [0.1, 0.4], stein: [0.1, 0.22] } },
  // Alle satt!: fisch = Anteil Wünsche nach Fisch, ruheSek = Pause einer Gruppe nach dem Essen. tempo: gruppen gleichzeitig (bis 5),
  // geduld in s
  satt: { leben: 3, stufen: [0, 5, 10, 20], minuten: 0.11, min: 2, fisch: 0.4, ruheSek: 2.5, vollNach: 25,
    tempo: { gruppen: [2, 5], geduld: [9, 5] } },
  // Fischerboot (statt Elefant/Kamel): alle abstandSek, bringt Brote = Minuten des Event-Ertrags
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
