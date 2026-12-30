// INHALT: Kurz-Event „Die Hochzeit zu Kana“ (ab 1.34.0, Wunsch Lukas 30.12.2026: drei weitere Events nach Jona, gleiches Prinzip,
// je neues Thema und eigene Quests). Thema, Ministry-Namen und Minispiele Vorschlag Claude. Texte: js/inhalte/texte/events/kana-2027.js,
// Bilder: assets/events/kana/ + assets/deko/kana-*.webp (3D per Skript, werkzeuge/kana/). Baupreise, Rangliste und Fahrzeug 1:1 wie
// babel-2026.js; Minispiel-Zahlen Vorschlag Claude, prüft der Balancing-Chat (docs/BALANCING-PRUEFEN.md). Schalter
// 'event:kana-2027' steht in js/inhalte/schalter.js auf AUS.
export default {
  id: 'kana-2027',
  bilder: 'kana',
  testStart: '2026-12-30T12:00:00+01:00',
  ankuendigungAb: '2027-01-13T18:00:00+01:00', // Ankündigungsknopf ab dem Ende von Josef (sobald der Schalter an ist): nie mehrere Ankündigungen auf einmal
  start: '2027-01-14T18:00:00+01:00', // 24 h nach dem Ende von Josef
  ende: '2027-01-16T18:00:00+01:00',
  ranglisteEnde: '2027-01-16T18:00:00+01:00',
  belohnungBis: '2027-01-23T00:00:00+01:00',
  ministries: [
    { id: 'baldachin', bildVon: 'jugendgottesdienst' }, // Hochzeitsbaldachin mit Blumen und Tüchern
    { id: 'musikbuehne', bildVon: 'lobpreis' },         // kleine Bühne der Musikanten (Flöte, Trommel, Tamburin)
    { id: 'dorfbrunnen', bildVon: 'pfadfinder' },       // Dorfbrunnen mit Eimern, hier holen die Diener das Wasser
    { id: 'weinlaube', bildVon: 'bibel' },              // Weinlaube mit Lesepult und Trauben
    { id: 'festkueche', bildVon: 'kirchencafe' },       // offene Festküche mit Brot, Oliven und Feigen
    { id: 'tanzplatz', bildVon: 'jugendkreis' },        // runder Tanzplatz unter Lampions
  ],
  bauenKosten: [0, 1.2e5, 1.5e6, 3e7, 4e8, 2.5e9],
  // kruege = Minispiel „Krüge füllen“, schlitten = Krüge vom Handwagen, tanz = Minispiel „Tanz mit!“
  quests: [
    { art: 'kruege', ziel: 25, pauseMin: 20 },
    { art: 'schlitten', ziel: 6 }, // = 2 Handwagen mit je 3 Krügen
    { art: 'tanz', ziel: 50, pauseMin: 20 },
  ],
  questTruhe: { sterneMinuten: 15, sterneMin: 50 },
  elefantKisten: 3,
  // Je abgeholter Quest kommt ein Steinkrug dazu; bei 6 Steinkrügen (Johannes 2,6) springt die Truhe auf. 10 Min. je Quest wie Babel
  archeTruhe: { paare: 6, sterneMinuten: 60, sterneMin: 300 },
  // Krüge füllen: Halten gießt Wasser in den Krug, an der goldenen Linie loslassen. Mitte der Linie = Perfekt (zählt doppelt), Rand =
  // Knapp. Zu wenig kostet die Combo, Überlaufen ein Leben. fuellen = Anteil Krug je s am Anfang, beschleunigen = so viel schneller
  // je s Halten, nachlauf = so viel läuft nach dem Loslassen noch nach. tempo: band = Breite der goldenen Linie (Anteil Krug),
  // fuellen = Grundtempo, hoch = höchste Lage der Linie (Mitte, Anteil Krug)
  kruege: { leben: 3, stufen: [0, 5, 10, 20], minuten: 0.13, min: 2, beschleunigen: 0.35, nachlauf: 0.02, perfekt: 0.3, vollNach: 25,
    tempo: { band: [0.16, 0.08], fuellen: [0.38, 0.6], hoch: [0.78, 0.9] } },
  // Tanz mit!: Instrumente fallen in drei Bahnen auf die Linie, im richtigen Moment die Bahn antippen. gut/perfekt = Zeitfenster in s
  // um die Linie, Daneben (Instrument verpasst) kostet ein Leben, Tippen ins Leere die Combo. tempo: fallSek = Zeit von oben bis
  // zur Linie, abstand in s, doppelt = Anteil zweier Instrumente auf einmal
  tanz: { leben: 5, stufen: [0, 5, 10, 20], minuten: 0.065, min: 1, gut: 0.16, perfekt: 0.07, frueh: 0.4, bahnen: 3, vollNach: 50,
    tempo: { fallSek: [2.1, 1.25], abstand: [0.8, 0.4], doppelt: [0, 0.2] } },
  // Handwagen (statt Elefant/Kamel): alle abstandSek, bringt Trauben = Minuten des Event-Ertrags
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
