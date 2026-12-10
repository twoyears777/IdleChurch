// INHALT: Charakter Lazarus – seltene Karte (ab 0.15.0, Wunsch Lukas, 29.11.2026).
// Lazarus steht in der Spielwelt beim Lobpreisgottesdienst – aber nur, wenn dieser gerade in der Rotation
// (unter den 7 gezogenen Ministries) ist. Er verstärkt nur dieses eine Ministry.
// Karten gibt es wie bei den anderen seltenen Karten aus Eisentruhe, Silbertruhe, Kollekten-Korb und von Abraham.
// Name hier einfach ändern (die id bleibt, sonst geht der Spielstand verloren). Aussehen in design/aussehen.js.
export default {
  id: 'lazarus',
  name: 'Lazarus',
  seltenheit: 'selten',
  ministry: null,          // kein Mitarbeiter (der Mitarbeiter des Lobpreisgottesdiensts bleibt Mia)
  stehtBei: 'lobpreis',    // steht in der Spielwelt bei diesem Ministry
  // Spenden dieses Ministrys × (start + proLevel × (Level − 1)): Lv. 1 ×1,3 (Wunsch Lukas),
  // +0,1 pro Level wie bei Maria (Vorschlag Claude, bestätigt Lukas 29.11.2026). Zählt in den ×-Wert der Karte.
  ministryBonus: { ministry: 'lobpreis', start: 1.3, proLevel: 0.1 },
  // ab 0.86.1 (Wunsch Lukas 10.12.2026, Notizen in der Charakter-Übersicht; Zahlen Vorschlag Claude, Go Lukas):
  // neue Werte, gelten nur mit Schalter „gabenneu“ (js/logik/gabenneu.js), sonst die Werte oben.
  gabenNeu: {
    ministryBonus: { ministry: 'lobpreis', start: 1.5, proLevel: 0.15 },
  },
};
