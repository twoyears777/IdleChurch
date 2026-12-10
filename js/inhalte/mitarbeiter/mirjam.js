// INHALT: Charakter Mirjam – seltene Karte (ab 0.62.0, Wunsch Lukas, Idee Claude 08.12.2026, 2. Mose 15,20).
// Mirjam, Schwester von Mose und Aaron, gehört zu keinem Ministry und steht am Dorfrand bei Mose (design/dorfrand.js).
// Fähigkeit „Mirjams Lied“ (mit Tamburin): alle Ministries schneller (wie Ester, nur schwächer; spiel.js).
// Geschwister-Bonus (REGELN.familienBoni → geschwister): Mose, Aaron und Mirjam auf dem Feld → Tempo × faktor.
// Karten gibt es wie bei allen seltenen Karten.
// Name hier einfach ändern (die id bleibt, sonst geht der Spielstand verloren). Aussehen in design/aussehen.js.
export default {
  id: 'mirjam',
  name: 'Mirjam',
  seltenheit: 'selten',
  ministry: null,
  // Geschwindigkeit aller Ministries × (start + proLevel × (Level − 1)): Lv. 1 ×1,5, Lv. 10 ×1,95
  // (Vorschlag Claude 08.12.2026; Ester sehr selten: ×2 bis ×2,9).
  alleGeschwindigkeit: { start: 1.5, proLevel: 0.05 },
  // ab 0.88.1 (Wunsch Lukas 10.12.2026, Notizen in der Charakter-Übersicht; Zahlen Vorschlag Claude, Go Lukas):
  // neue Werte, gelten nur mit Schalter „gabenneu“ (js/logik/gabenneu.js), sonst die Werte oben.
  gabenNeu: {
    alleGeschwindigkeit: { start: 1.5, proLevel: 0.08 },
  },
};
