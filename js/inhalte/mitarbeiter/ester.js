// INHALT: Charakter Ester – sehr seltene Karte (ab 0.20.0, Wunsch Lukas).
// Ester gehört zu keinem Ministry und steht im Charakter-Bereich (bei David, Maria, Daniel …). Wie Maria wirkt sie
// auf ALLE Ministries – aber auf die Geschwindigkeit statt auf die Spenden (Durchlauf-Dauer ÷ Faktor).
// Karten gibt es aus allem, was sehr seltene Karten bringt: Bronze- und Silbertruhe, Quest-Truhe, Prestige
// (Abraham bringt weiter nur seltene Karten).
// Name hier einfach ändern (die id bleibt, sonst geht der Spielstand verloren). Aussehen in design/aussehen.js.
export default {
  id: 'ester',
  name: 'Ester',
  seltenheit: 'sehrSelten',
  ministry: null,
  // Geschwindigkeit aller Ministries × (start + proLevel × (Level − 1)): Lv. 1 ×2, +0,1 pro Level (Wunsch Lukas).
  alleGeschwindigkeit: { start: 2, proLevel: 0.1 },
};
