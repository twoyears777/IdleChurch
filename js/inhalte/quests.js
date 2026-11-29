// INHALT: Quests mit Quest-Truhe (ab 0.19.0, Wunsch Lukas 29.11.2026). Nur Werte, keine Logik.
// Über der unteren Leiste steht immer genau eine Quest. Ist sie geschafft, gibt es eine Truhe zum Öffnen,
// danach kommt die nächste Quest aus der Liste (im Wechsel, Reihenfolge wie hier). Titel stehen in texte.js → quests.
// Bei jedem Prestige wird die laufende Quest verworfen und die nächste gezogen (Entscheidung Lukas).
//
// Ziele (Vorschlag Claude, von Lukas bestätigt; „Öffne Truhen“ 1–3 auf Wunsch Lukas):
//  ziel        = feste Zahl
//  zielMin/Max = zufällige Zahl dazwischen
//  minuten     = nur bei Spenden: so viele Minuten des aktuellen Ertrags aller gebauten Ministries
export const QUESTS = [
  { art: 'stufen', ziel: 25 },              // Baue Ministries aus: Stufen kaufen
  { art: 'charakterLevel', ziel: 1 },       // Verbessere Charakter-Karten: Level up
  { art: 'ministryLevel', ziel: 1 },        // Verbessere Ministry-Karten: Level up
  { art: 'segen', ziel: 5 },                // Sammel Segen (alles, was dazukommt)
  { art: 'spenden', minuten: 15 },          // Sammel Spenden (nach dem aktuellen Ertrag, beim Ziehen festgelegt)
  { art: 'truhen', zielMin: 1, zielMax: 3 }, // Öffne Truhen (Shop-Truhen und Kollekten-Korb)
  { art: 'karren', ziel: 1 },               // Leere den Karren
];

// Belohnung: Quest-Holztruhe (Lukas: „erstmal nur eine Holztruhe“, gibt Segen, Spenden und Karten,
// auch seltene und sehr seltene mit geringer Wahrscheinlichkeit). Werte Vorschlag Claude, von Lukas bestätigt.
//  truhe             = Bild (design/assets.js → truhen)
//  karten            = so viele zufällige Karten
//  segenMin/Max      = zufällig so viel Segen
//  spendenMinuten    = Minuten des aktuellen Ertrags (immer dabei)
//  selteneChance     = Chance je Karte auf Selten, sehrSelteneChance = auf Sehr Selten
export const QUEST_TRUHE = {
  truhe: 'holz', karten: 3, segenMin: 2, segenMax: 4, spendenMinuten: 5,
  selteneChance: 0.03, sehrSelteneChance: 0.005,
};
