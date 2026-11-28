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
  // ertrag = Spenden pro Durchlauf ×, geschwindigkeit = Durchläufe pro Zeit × (×2 = doppelt so schnell)
  karte: {
    level: [
      { ertrag: 2 },   // Level 2
      { geschwindigkeit: 2 },   // Level 3
      { ertrag: 2 },   // Level 4
      { geschwindigkeit: 2 },   // Level 5
      { ertrag: 3 },   // Level 6
      { geschwindigkeit: 2 },   // Level 7
      { ertrag: 3 },   // Level 8
      { ertrag: 5 },   // Level 9
    ],
  },
};
