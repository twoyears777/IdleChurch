// INHALT: Charakter Daniel – dritte seltene Karte (ab 0.10.0-4, Wunsch Lukas, 29.11.2026).
// Daniel gehört zu keinem Ministry. Er steht im Charakter-Bereich unter dem ersten Ministry (neben König David)
// und bringt in festen Abständen gewöhnliche Karten, die über seinem Kopf erscheinen und per Antippen eingesammelt werden.
// Die Karte ist zufällig aus allen gewöhnlichen Karten, auch aus solchen, die man noch nicht hat (Entscheidung Lukas):
// Dann schaltet sie die Karte frei. Ist die Karte fertig, wartet sie, bis man sie abholt (wie bei David, Entscheidung Lukas).
// Karten von Daniel selbst gibt es wie bei Maria und David nur aus der Eisentruhe oder selten aus dem Kollekten-Korb.
// Name hier einfach ändern (die id bleibt, sonst geht der Spielstand verloren). Aussehen in design/aussehen.js.
export default {
  id: 'daniel',
  name: 'Daniel',
  seltenheit: 'selten',
  ministry: null,
  // Karten alle x Minuten, pro Level (Eintrag 1 = Lv. 1). Lv. 1: 1 Karte pro Stunde (Wunsch Lukas),
  // danach weniger Zeit oder mehr Karten (Werte Vorschlag Claude, von Lukas bestätigt am 29.11.2026).
  zeitKarten: [
    { karten: 1, minuten: 60 },
    { karten: 1, minuten: 50 },
    { karten: 1, minuten: 40 },
    { karten: 2, minuten: 60 },
    { karten: 2, minuten: 50 },
    { karten: 2, minuten: 40 },
    { karten: 3, minuten: 60 },
    { karten: 3, minuten: 50 },
    { karten: 3, minuten: 40 },
    { karten: 4, minuten: 40 },
    // Lv. 11–30 (ab 0.86.0, Wunsch Lukas; Vorschlag Claude): halbe Steigerung je Level (Lv. 30 ≈ 11,6 pro Stunde)
    { karten: 7, minuten: 67 },
    { karten: 7, minuten: 64 },
    { karten: 7, minuten: 61 },
    { karten: 8, minuten: 68 },
    { karten: 8, minuten: 65 },
    { karten: 8, minuten: 63 },
    { karten: 8, minuten: 60 },
    { karten: 9, minuten: 66 },
    { karten: 9, minuten: 64 },
    { karten: 9, minuten: 62 },
    { karten: 10, minuten: 66 },
    { karten: 10, minuten: 64 },
    { karten: 10, minuten: 62 },
    { karten: 10, minuten: 61 },
    { karten: 11, minuten: 65 },
    { karten: 11, minuten: 63 },
    { karten: 11, minuten: 62 },
    { karten: 11, minuten: 60 },
    { karten: 12, minuten: 64 },
    { karten: 12, minuten: 62 },
  ],
};
