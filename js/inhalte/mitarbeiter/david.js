// INHALT: Charakter König David – zweite seltene Karte (ab 0.9.0-6, Wunsch Lukas, 29.11.2026).
// David gehört zu keinem Ministry. Er steht im Charakter-Bereich unter dem ersten Ministry
// und bringt in festen Abständen Segen, der über seinem Kopf erscheint und per Antippen eingesammelt wird.
// Karten nur aus der Eisentruhe, wie Maria (Entscheidung Lukas); ab 0.9.0-7 selten auch aus dem Kollekten-Korb.
// Name hier einfach ändern (die id bleibt, sonst geht der Spielstand verloren). Aussehen in design/aussehen.js.
export default {
  id: 'david',
  name: 'König David',
  seltenheit: 'selten',
  ministry: null,
  // Segen alle x Minuten, pro Level (Eintrag 1 = Lv. 1). Lv. 1: 1 Segen alle 3 h (Wunsch Lukas),
  // danach weniger Zeit und mehr Segen (Werte Vorschlag Claude, 29.11.2026).
  zeitSegen: [
    { segen: 1, minuten: 180 },
    { segen: 1, minuten: 160 },
    { segen: 2, minuten: 140 },
    { segen: 2, minuten: 120 },
    { segen: 3, minuten: 105 },
    { segen: 3, minuten: 90 },
    { segen: 4, minuten: 80 },
    { segen: 4, minuten: 70 },
    { segen: 5, minuten: 60 },
    { segen: 6, minuten: 60 },
    // Lv. 11–30 (ab 0.86.0, Wunsch Lukas; Vorschlag Claude): halbe Steigerung je Level (Lv. 30 ≈ 12,3 pro Stunde)
    { segen: 7, minuten: 67 },
    { segen: 7, minuten: 63 },
    { segen: 7, minuten: 60 },
    { segen: 8, minuten: 66 },
    { segen: 8, minuten: 63 },
    { segen: 8, minuten: 61 },
    { segen: 9, minuten: 66 },
    { segen: 9, minuten: 63 },
    { segen: 9, minuten: 61 },
    { segen: 10, minuten: 66 },
    { segen: 10, minuten: 63 },
    { segen: 10, minuten: 61 },
    { segen: 11, minuten: 65 },
    { segen: 11, minuten: 63 },
    { segen: 11, minuten: 62 },
    { segen: 12, minuten: 65 },
    { segen: 12, minuten: 63 },
    { segen: 12, minuten: 62 },
    { segen: 12, minuten: 60 },
    { segen: 13, minuten: 63 },
  ],
};
