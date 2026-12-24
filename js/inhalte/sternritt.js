// INHALT: Minispiel „Dem Stern nach“ (ab 1.24.0, Wunsch Lukas 24.12.2026: „kleines minispiel für den weg der weisen“).
// Teil der Weihnachtsaktion „Die Heilige Nacht“ (js/inhalte/heiligenacht.js). Nur Werte, keine Logik. Alle Zahlen Vorschlag Claude.
// Längen in „Schritten“ (1 Schritt ≈ Breite eines Kamels), Zeiten in Sekunden.
export const STERNRITT = {
  leben: 3,
  trostLeben: 2,       // nach jedem Fehlversuch ein Leben mehr, höchstens so viele
  schonzeit: 1.5,      // nach einem Treffer
  bremse: { sek: 0.45, faktor: 0.55 },
  // Sprung: Höhe und Dauer des ersten, Schub des zweiten in der Luft
  sprung: { hoehe: 1.05, sek: 0.74, zweiter: 0.92 },
  puffer: 0.14,        // so früh vor der Landung zählt ein Tipp noch
  // Trefferflächen (großzügig zugunsten der Spieler)
  figurHalb: 0.17, figurMitte: 0.55,
  greifen: { x: 0.44, y: 0.62 },
  hindernisse: {
    fels: { hoehe: 0.44, halb: 0.24 },
    kruege: { hoehe: 0.40, halb: 0.24 },
    busch: { hoehe: 0.36, halb: 0.24 },
    schaf: { hoehe: 0.46, halb: 0.24 },
    felsturm: { hoehe: 1.06, halb: 0.22, hoch: true }, // nur mit Doppelsprung
  },
  // Flug auf der Sternschnuppe: gedrückt halten = steigen
  flug: { sek: 4.6, tempo: 1.3, steigen: 9, fallen: 7.5, hoechstens: 2.6, unten: 0.55, oben: 3.1 },
  vorlauf: 7,          // freie Strecke am Anfang
  auslauf: 5,          // freie Strecke vor dem Ziel
  // Etappen: id = Weiser, der die Karawane anführt. gewichte = wie oft ein Baustein vorkommt.
  // abstand = Sekunden zwischen zwei Bausteinen (Anfang → Ende der Etappe), flug = Anteil der Strecke, ab dem die Sternschnuppe kommt
  etappen: [
    { id: 'weiser1', saat: 11, laenge: 78, tempo: [2.5, 2.8], abstand: [1.05, 0.85], arten: ['fels', 'busch', 'kruege'],
      gewichte: { einzel: 5, reihe: 2, bogen: 1 } },
    { id: 'weiser2', saat: 24, laenge: 104, tempo: [2.7, 3.1], abstand: [0.95, 0.7], arten: ['fels', 'busch', 'kruege', 'schaf'],
      gewichte: { einzel: 4, hoch: 2, doppel: 2, reihe: 1, bogen: 1 }, flug: 0.45 },
    { id: 'weiser3', saat: 26, laenge: 126, tempo: [2.9, 3.4], abstand: [0.85, 0.6], arten: ['fels', 'busch', 'kruege', 'schaf'],
      gewichte: { einzel: 3, hoch: 3, doppel: 3, reihe: 1, bogen: 1 }, flug: 0.55 },
  ],
  wertung: [0, 0.6, 0.9], // Anteil der Sterne für 1, 2, 3 Wertungssterne
};
