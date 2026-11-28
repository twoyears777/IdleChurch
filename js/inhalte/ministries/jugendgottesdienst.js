// INHALT: Ministry – Jugendgottesdienst
// Name und Karte. Kosten, Ertrag und Dauer hängen am Platz (js/inhalte/plaetze.js),
// weil die Ministries bei jedem Prestige zufällig auf die Plätze verteilt werden.
// Aussehen (Symbol, Farben) steht in design/aussehen.js.
export default {
  id: 'jugendgottesdienst',
  name: 'Jugendgottesdienst',
  seltenheit: 'gewoehnlich',   // Seltenheit der Karte (Stufen in js/inhalte/regeln.js)

  // Ministry-Karte: Level 2, 3, … (steigen mit gesammelten Karten, bleiben bei Prestige).
  // Wie viele Karten ein Level braucht, steht in js/inhalte/regeln.js → kartenFuerLevel.
  // ertrag = Spenden pro Durchlauf ×, tempo = Dauer eines Durchlaufs ×
  karte: {
    level: [
      { ertrag: 2 },   // Level 2
      { tempo: 0.8 },   // Level 3
      { ertrag: 2 },   // Level 4
      { tempo: 0.8 },   // Level 5
      { ertrag: 3 },   // Level 6
      { tempo: 0.75 },   // Level 7
      { ertrag: 3 },   // Level 8
      { ertrag: 5 },   // Level 9
    ],
  },
};
