// INHALT: Charakter Zachäus – gewöhnliche Karte (ab 0.18.0, Wunsch Lukas, 29.11.2026).
// Zachäus gehört zur Krabbelgruppe: Er steht in der Spielwelt bei ihr – aber nur, wenn sie im aktuellen
// Prestige-Durchlauf dabei ist – und verstärkt nur dieses eine Ministry (wie Lazarus beim Lobpreisgottesdienst).
// Karten gibt es wie bei allen gewöhnlichen Karten (Truhen, Korb, Prestige, Daniel).
// Name hier einfach ändern (die id bleibt, sonst geht der Spielstand verloren). Aussehen in design/aussehen.js.
export default {
  id: 'zachaeus',
  name: 'Zachäus',
  seltenheit: 'gewoehnlich',
  ministry: null,
  stehtBei: 'krabbelgruppe',
  // Spenden der Krabbelgruppe × (start + proLevel × (Level − 1)): Lv. 1 ×1,3 (Wunsch Lukas),
  // +0,1 pro Level wie bei Lazarus (Annahme Claude).
  ministryBonus: { ministry: 'krabbelgruppe', start: 1.3, proLevel: 0.1 },
};
