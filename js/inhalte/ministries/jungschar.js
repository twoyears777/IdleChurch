// INHALT: Ministry – Gemischte Jungschar (ab 0.16.0, Wunsch Lukas 29.11.2026)
// Name und Karte. Kosten, Ertrag und Dauer hängen am Platz (js/inhalte/plaetze.js).
// start: false = nicht von Anfang an dabei. Erst wenn man die Karte gezogen hat (Truhe, Korb, Prestige …),
// kommt das Ministry bei einem Prestige in die Auswahl.
// Seltene Ministries sind etwas stärker: Faktor in js/inhalte/regeln.js → ministrySeltenFaktor.
export default {
  id: 'jungschar',
  name: 'Gemischte Jungschar',
  seltenheit: 'selten',   // Seltenheit der Karte (Stufen in js/inhalte/regeln.js)
  start: false,

  // Ministry-Karte: Level 2, 3, … (steigen mit gesammelten Karten, bleiben bei Prestige).
  // ertrag = Spenden pro Durchlauf ×, geschwindigkeit = Durchläufe pro Zeit ×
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
