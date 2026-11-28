// INHALT: Ministry – Jugendgottesdienst
// Name und Karte. Kosten, Ertrag und Dauer hängen am Platz (js/inhalte/plaetze.js),
// weil die Ministries bei jedem Prestige zufällig auf die Plätze verteilt werden.
// Aussehen (Symbol, Farben) steht in design/aussehen.js.
export default {
  id: 'jugendgottesdienst',
  name: 'Jugendgottesdienst',
  seltenheit: 'gewoehnlich',   // Seltenheit der Karte (Stufen in js/inhalte/regeln.js)

  // Ministry-Karte: Level 2, 3, … (kosten Segen, bleiben bei Prestige).
  // ertrag = Spenden pro Durchlauf ×, tempo = Dauer eines Durchlaufs ×
  karte: {
    level: [
      { kosten: 6, ertrag: 2 },   // Level 2
      { kosten: 8, tempo: 0.8 },   // Level 3
      { kosten: 15, ertrag: 2 },   // Level 4
      { kosten: 18, tempo: 0.8 },   // Level 5
      { kosten: 30, ertrag: 3 },   // Level 6
      { kosten: 45, tempo: 0.75 },   // Level 7
      { kosten: 75, ertrag: 3 },   // Level 8
      { kosten: 150, ertrag: 5 },   // Level 9
    ],
  },
};
