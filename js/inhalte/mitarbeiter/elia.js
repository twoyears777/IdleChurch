// INHALT: Charakter Elia – erste Karte der Seltenheit „Ultra Selten“ (ab 0.20.0, Wunsch Lukas).
// Elia steht in der Spielwelt bei den Pfadfindern (neben Jona) – aber nur, wenn sie im aktuellen Prestige-Durchlauf
// dabei sind. Er macht das Ministry schneller (Durchlauf-Dauer ÷ Faktor); mit Jona zusammen multiplizieren sich die Boni.
// Karten gibt es nur mit viel Glück aus der Silbertruhe und beim Prestige (Entscheidung Lukas).
// Name hier einfach ändern (die id bleibt, sonst geht der Spielstand verloren). Aussehen in design/aussehen.js.
export default {
  id: 'elia',
  name: 'Elia',
  seltenheit: 'ultraSelten',
  ministry: null,
  stehtBei: 'pfadfinder',
  // Geschwindigkeit der Pfadfinder × (start + proLevel × (Level − 1)): Lv. 1 ×4, +0,2 pro Level (Wunsch Lukas).
  geschwindigkeitBonus: { ministry: 'pfadfinder', start: 4, proLevel: 0.2 },
};
