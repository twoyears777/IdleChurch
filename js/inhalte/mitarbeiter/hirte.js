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
  offlineBonus: { start: 1.1, proLevel: 0.1 },
};
