// INHALT: Ministry – Seniorennachmittag
// Name und Karte. Kosten, Ertrag und Dauer hängen am Platz (js/inhalte/plaetze.js),
// weil die Ministries bei jedem Prestige zufällig auf die Plätze verteilt werden.
// Aussehen (Symbol, Farben) steht in design/aussehen.js.
export default {
  id: 'senioren',
  name: 'Seniorennachmittag',
  seltenheit: 'gewoehnlich',   // Seltenheit der Karte (Stufen in js/inhalte/regeln.js)

  // Ministry-Karte: Level 2, 3, … (kosten Segen, bleiben bei Prestige).
  // ertrag = Spenden pro Durchlauf ×, geschwindigkeit = Durchläufe pro Zeit × (×2 = doppelt so schnell)
  karte: {
    level: [
      { kosten: 8, ertrag: 2 },   // Level 2
      { kosten: 10, geschwindigkeit: 2 },   // Level 3
      { kosten: 20, ertrag: 2 },   // Level 4
      { kosten: 24, geschwindigkeit: 2 },   // Level 5
      { kosten: 40, ertrag: 3 },   // Level 6
      { kosten: 60, geschwindigkeit: 2 },   // Level 7
      { kosten: 100, ertrag: 3 },   // Level 8
      { kosten: 200, ertrag: 5 },   // Level 9
    ],
  },
};
