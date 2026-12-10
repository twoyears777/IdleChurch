// INHALT: Charakter Salomo – ultra seltene Karte (ab 0.32.0, Wunsch Lukas).
// Salomo gehört zu keinem Ministry und steht im Dorfrand oben vor dem Pavillon (design/dorfrand.js → figuren).
// Fähigkeit „Weisheit“ (Wunsch Lukas): dauerhaft mehr Spenden ALLER Ministries, je mehr verschiedene Karten man in der
// Sammlung hat (freigeschaltete Ministry-Karten + Charakter-Karten, wie der Erfolg „Gesammelte Karten“).
// Gilt immer, auch offline (wie Maria). Karten gibt es aus allem, was ultra seltene Karten bringt (wie Elia/Eva).
// Name hier einfach ändern (die id bleibt, sonst geht der Spielstand verloren). Aussehen in design/aussehen.js.
export default {
  id: 'salomo',
  name: 'Salomo',
  seltenheit: 'ultraSelten',
  ministry: null,
  // Spenden aller Ministries × (1 + Anzahl verschiedener Karten × Prozent / 100),
  // Prozent je Karte = start + proLevel × (Level − 1): Lv. 1 0,5 % je Karte, je Level +0,1 Prozentpunkte
  // (ab 0.33.0 Balancing-Chat, Go Lukas; bei 40 Karten Lv. 1 ×1,2, Lv. 10 ×1,56; vorher 1 % + 0,25 = ×1,4 bis ×2,3).
  sammlungBonus: { start: 0.5, proLevel: 0.1 },
  // ab 0.87.1 (Wunsch Lukas 10.12.2026, Notizen in der Charakter-Übersicht; Zahlen Vorschlag Claude, Go Lukas):
  // neue Werte, gelten nur mit Schalter „gabenneu“ (js/logik/gabenneu.js), sonst die Werte oben.
  gabenNeu: {
    sammlungBonus: { start: 1, proLevel: 0.2 },
  },
};
