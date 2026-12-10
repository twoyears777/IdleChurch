// INHALT: Charakter Maria – die erste seltene Karte (ab 0.8.0-3, Wunsch Lukas, 28.11.2026).
// Maria gehört zu keinem Ministry. Sie wirkt auf ALLE Ministries und steht am Weganfang der Spielwelt.
// Man bekommt sie nur aus der Eisentruhe (Entscheidung Lukas; ab 0.9.0-7 selten auch aus dem Kollekten-Korb): Die erste Karte schaltet sie frei,
// weitere Karten bringen sie wie die anderen Charaktere aufs nächste Level.
// Name hier einfach ändern (die id bleibt, sonst geht der Spielstand verloren). Aussehen in design/aussehen.js.
export default {
  id: 'maria',
  name: 'Maria',
  seltenheit: 'selten',   // Seltenheit der Karte (Stufen in js/inhalte/regeln.js)
  ministry: null,         // für kein einzelnes Ministry zuständig
  // Ertrag aller Ministries × (start + proLevel × (Level − 1)): Lv. 1 ×1,3, Lv. 2 ×1,4 … Lv. 10 ×2,2
  // (Lv. 1 Wunsch Lukas, +0,1 pro Level Entscheidung Lukas, Vorschlag Claude)
  alleMinistries: { start: 1.3, proLevel: 0.1 },
  // ab 0.86.1 (Wunsch Lukas 10.12.2026, Notizen in der Charakter-Übersicht; Zahlen Vorschlag Claude, Go Lukas):
  // neue Werte, gelten nur mit Schalter „gabenneu“ (js/logik/gabenneu.js), sonst die Werte oben.
  gabenNeu: {
    alleMinistries: { start: 1.3, proLevel: 0.13 },
  },
};
