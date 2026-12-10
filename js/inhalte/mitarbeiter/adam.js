// INHALT: Charakter Adam – seltene Karte (ab 0.20.0, Wunsch Lukas).
// Adam steht in der Spielwelt beim Kirchencafé – aber nur, wenn dieser im aktuellen Prestige-Durchlauf dabei ist
// (wie Lazarus und Zachäus). Neu: Er macht das Ministry SCHNELLER statt mehr Spenden (Durchlauf-Dauer ÷ Faktor).
// Karten gibt es wie bei den anderen seltenen Karten (Eisen-, Bronze- und Silbertruhe, Kollekten-Korb, Quest-Truhe, Prestige, Abraham).
// Name hier einfach ändern (die id bleibt, sonst geht der Spielstand verloren). Aussehen in design/aussehen.js.
export default {
  id: 'adam',
  name: 'Adam',
  seltenheit: 'selten',
  ministry: null,
  stehtBei: 'kirchencafe',
  // Geschwindigkeit des Kirchencafés × (start + proLevel × (Level − 1)): Lv. 1 ×2, +0,1 pro Level (Wunsch Lukas).
  geschwindigkeitBonus: { ministry: 'kirchencafe', start: 2, proLevel: 0.1 },
  // ab 0.86.1 (Wunsch Lukas 10.12.2026, Notizen in der Charakter-Übersicht; Zahlen Vorschlag Claude, Go Lukas):
  // neue Werte, gelten nur mit Schalter „gabenneu“ (js/logik/gabenneu.js), sonst die Werte oben.
  gabenNeu: {
    geschwindigkeitBonus: { ministry: 'kirchencafe', start: 2.5, proLevel: 0.15 },
  },
};
