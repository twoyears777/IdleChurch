// INHALT: Ministry – Seniorennachmittag
// Name und Karte. Kosten, Ertrag und Dauer hängen am Platz (js/inhalte/plaetze.js),
// weil die Ministries bei jedem Prestige zufällig auf die Plätze verteilt werden.
// Aussehen (Symbol, Farben) steht in design/aussehen.js.
export default {
  id: 'senioren',
  name: 'Seniorennachmittag',
  seltenheit: 'gewoehnlich',   // Seltenheit der Karte (Stufen in js/inhalte/regeln.js)
  start: false,   // ab 0.16.0 (Lukas): erst mit der Karte in der Auswahl; wer ihn schon hat, behält ihn
  // ab 0.20.0 (Wunsch Lukas, Zahlen Vorschlag Claude): Start-Dauer ×5,0 statt ×1,1; Spenden pro Durchlauf ×4,09
  // (= Dauer-Faktor ÷ 1,1 × 0,9, also leicht unter Ausgleich, damit die Einnahmen pro Sekunde nur wenig sinken)
  startDauerFaktor: 5.0,
  startSpendenFaktor: 4.09,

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
      { ertrag: 3 },   // Level 10  (ab 0.22.0, Wunsch Lukas: bis Lv. 30; Werte Vorschlag Claude)
      { ertrag: 1.5 },   // Level 11
      { geschwindigkeit: 1.25 },   // Level 12
      { ertrag: 1.5 },   // Level 13
      { geschwindigkeit: 1.25 },   // Level 14
      { ertrag: 1.5 },   // Level 15
      { geschwindigkeit: 1.25 },   // Level 16
      { ertrag: 1.5 },   // Level 17
      { geschwindigkeit: 1.25 },   // Level 18
      { ertrag: 1.5 },   // Level 19
      { ertrag: 3 },   // Level 20
      { ertrag: 1.5 },   // Level 21
      { geschwindigkeit: 1.25 },   // Level 22
      { ertrag: 1.5 },   // Level 23
      { geschwindigkeit: 1.25 },   // Level 24
      { ertrag: 1.5 },   // Level 25
      { geschwindigkeit: 1.25 },   // Level 26
      { ertrag: 1.5 },   // Level 27
      { geschwindigkeit: 1.25 },   // Level 28
      { ertrag: 1.5 },   // Level 29
      { ertrag: 3 },   // Level 30
    ],
  },
};
