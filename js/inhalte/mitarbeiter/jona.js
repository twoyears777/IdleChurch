// INHALT: Charakter Jona – seltene Karte (ab 0.20.0, Wunsch Lukas).
// Jona steht in der Spielwelt bei den Pfadfindern – aber nur, wenn sie im aktuellen Prestige-Durchlauf dabei sind
// (wie Lazarus und Zachäus). Er macht das Ministry schneller (Durchlauf-Dauer ÷ Faktor). Steht zusammen mit Elia
// bei den Pfadfindern, die Boni multiplizieren sich.
// Karten gibt es wie bei den anderen seltenen Karten (Eisen-, Bronze- und Silbertruhe, Kollekten-Korb, Quest-Truhe, Prestige, Abraham).
// Name hier einfach ändern (die id bleibt, sonst geht der Spielstand verloren). Aussehen in design/aussehen.js.
export default {
  id: 'jona',
  name: 'Jona',
  seltenheit: 'selten',
  ministry: null,
  stehtBei: 'pfadfinder',
  // Geschwindigkeit der Pfadfinder × (start + proLevel × (Level − 1)): Lv. 1 ×2, +0,1 pro Level (Wunsch Lukas).
  geschwindigkeitBonus: { ministry: 'pfadfinder', start: 2, proLevel: 0.1 },
  // ab 0.86.1 (Wunsch Lukas 10.12.2026, Notizen in der Charakter-Übersicht; Zahlen Vorschlag Claude, Go Lukas):
  // neue Werte, gelten nur mit Schalter „gabenneu“ (js/logik/gabenneu.js), sonst die Werte oben.
  gabenNeu: {
    geschwindigkeitBonus: { ministry: 'pfadfinder', start: 2.5, proLevel: 0.15 },
  },
};
