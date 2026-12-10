// INHALT: Charakter Hirte – Event-Karte Weihnachten 2026 (ab 0.24.0, Wunsch Lukas).
// Gewöhnlich, steht auf dem Marktplatz. Erhöht die Offline-Belohnung (Standard ab 0.24.0 nur noch 50 %, REGELN.offlineAnteil).
// Karten nur während des Events aus den Truhen (event), danach bleibt er in der Sammlung.
export default {
  id: 'hirte',
  name: 'Hirte',
  seltenheit: 'gewoehnlich',
  ministry: null,
  event: 'weihnachten-2026',
  // Offline-Belohnung × (start + proLevel × (Level − 1)): Lv. 1 ×1,1, Lv. 10 ×2,0 = wieder 100 % (Wunsch Lukas ×1,1, Steigerung Vorschlag Claude)
  // Lv. 11–30 (ab 0.86.0, Wunsch Lukas): nur +0,03 pro Level → Lv. 30 ×2,6 = 130 % offline
  // Offline gibt es höchstens 100 % (spiel.js → offlineAnteil). Deshalb ab 0.88.1 (Wunsch Lukas, Variante b; Wert Vorschlag Claude):
  // ab Lv. 11 je Level +stundenProLevelAb11 Stunden höchste Offline-Zeit (REGELN.offlineMaxStunden 8 h → Lv. 30 12 h).
  offlineBonus: { start: 1.1, proLevel: 0.1, proLevelAb11: 0.03, stundenProLevelAb11: 0.2 },
};
