// INHALT: Ministry – Lobpreisgottesdienst
// Name und Karte. Kosten, Ertrag und Dauer hängen am Platz (js/inhalte/plaetze.js),
// weil die Ministries bei jedem Prestige zufällig auf die Plätze verteilt werden.
// Aussehen (Symbol, Farben) steht in design/aussehen.js.
export default {
  id: 'lobpreis',
  name: 'Lobpreisgottesdienst',
  seltenheit: 'gewoehnlich',   // Seltenheit der Karte (Stufen in js/inhalte/regeln.js)

  // Ministry-Karte: Level 2, 3, … (kosten Segen, bleiben bei Prestige).
  // ertrag = Spenden pro Durchlauf ×, tempo = Dauer eines Durchlaufs ×
  karte: {
    level: [
      { kosten: 10, ertrag: 2 },   // Level 2
      { kosten: 12, tempo: 0.8 },   // Level 3
      { kosten: 25, ertrag: 2 },   // Level 4
      { kosten: 30, tempo: 0.8 },   // Level 5
      { kosten: 50, ertrag: 3 },   // Level 6
      { kosten: 75, tempo: 0.75 },   // Level 7
      { kosten: 125, ertrag: 3 },   // Level 8
      { kosten: 250, ertrag: 5 },   // Level 9
    ],
  },
};
