// INHALT: Charakter Stephanus – sehr seltene Karte (ab 0.21.0, Wunsch Lukas).
// Stephanus gehört zu keinem Ministry und steht auf dem Marktplatz in einem Käfig.
// Wie Maria wirkt er auf die Spenden ALLER Ministries – aber nur, solange das Ministry „ohne“ im aktuellen
// Prestige-Durchlauf auf keinem Platz steht (Wunsch Lukas: ohne Lobpreis).
// Karten gibt es aus allem, was sehr seltene Karten bringt (wie Ester): Bronze- und Silbertruhe, Quest-Truhe, Prestige.
// Name hier einfach ändern (die id bleibt, sonst geht der Spielstand verloren). Aussehen in design/aussehen.js.
export default {
  id: 'stephanus',
  name: 'Stephanus',
  seltenheit: 'sehrSelten',
  ministry: null,
  // Spenden aller Ministries × (start + proLevel × (Level − 1)), solange „ohne“ nicht im Durchlauf ist:
  // Lv. 1 ×2, +0,5 pro Level (Wunsch Lukas).
  alleOhne: { ohne: 'lobpreis', start: 2, proLevel: 0.5 },
};
