// INHALT: Charakter Gideon – seltene Karte (ab 0.20.0, Wunsch Lukas).
// Gideon steht in der Spielwelt beim Blasorchester – aber nur, wenn es im aktuellen Prestige-Durchlauf dabei ist
// (wie Lazarus und Zachäus). Er macht das Ministry schneller (Durchlauf-Dauer ÷ Faktor).
// Karten gibt es wie bei den anderen seltenen Karten (Eisen-, Bronze- und Silbertruhe, Kollekten-Korb, Quest-Truhe, Prestige, Abraham).
// Name hier einfach ändern (die id bleibt, sonst geht der Spielstand verloren). Aussehen in design/aussehen.js.
export default {
  id: 'gideon',
  name: 'Gideon',
  seltenheit: 'selten',
  ministry: null,
  stehtBei: 'blasorchester',
  // Geschwindigkeit des Blasorchesters × (start + proLevel × (Level − 1)): Lv. 1 ×2, +0,1 pro Level (Wunsch Lukas).
  geschwindigkeitBonus: { ministry: 'blasorchester', start: 2, proLevel: 0.1 },
  // ab 0.86.1 (Wunsch Lukas 10.12.2026, Notizen in der Charakter-Übersicht; Zahlen Vorschlag Claude, Go Lukas):
  // neue Werte, gelten nur mit Schalter „gabenneu“ (js/logik/gabenneu.js), sonst die Werte oben.
  gabenNeu: {
    geschwindigkeitBonus: { ministry: 'blasorchester', start: 2.5, proLevel: 0.15 },
  },
};
