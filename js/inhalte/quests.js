// INHALT: Quests mit Quest-Truhe (ab 0.19.0, Wunsch Lukas 29.11.2026). Nur Werte, keine Logik.
// Ab 0.19.3 stehen oben 3 Quests nebeneinander (vorher eine). Ist sie geschafft, gibt es eine Truhe zum Öffnen,
// danach kommt die nächste Quest aus der Liste (im Wechsel, Reihenfolge wie hier). Titel stehen in texte.js → quests.
// Bei jedem Prestige wird die laufende Quest verworfen und die nächste gezogen (Entscheidung Lukas).
//
// Ziele (Vorschlag Claude, von Lukas bestätigt; „Öffne Truhen“ 1–3 auf Wunsch Lukas):
//  ziel        = feste Zahl
//  zielMin/Max = zufällige Zahl dazwischen
//  minuten     = nur bei Spenden: so viele Minuten des aktuellen Ertrags aller gebauten Ministries
// Ab 0.19.3 (Lukas): 3 Quests gleichzeitig, jede mit eigener Truhe, Ziele etwas schwerer (Werte Vorschlag Claude;
// bis 0.19.2: 25 Stufen, 1, 1, 5 Segen, 15 min, 1–3 Truhen, 1 Karren).
export const QUESTS_GLEICHZEITIG = 3;

export const QUESTS = [
  { art: 'stufen', ziel: 50 },              // Baue Ministries aus: Stufen kaufen
  { art: 'charakterLevel', ziel: 2 },       // Verbessere Charakter-Karten: Level up
  { art: 'ministryLevel', ziel: 2 },        // Verbessere Ministry-Karten: Level up
  { art: 'segen', ziel: 10 },               // Sammel Segen (alles, was dazukommt)
  { art: 'spenden', minuten: 30 },          // Sammel Spenden (nach dem aktuellen Ertrag, beim Ziehen festgelegt)
  { art: 'truhen', zielMin: 2, zielMax: 4 }, // Öffne Truhen (Shop-Truhen und Kollekten-Korb)
  { art: 'karren', ziel: 2 },               // Leere den Karren
  // ab 0.68.0 (Wunsch Lukas 09.12.2026, Ziele Vorschlag Claude): vier Quests zusätzlich
  { art: 'pfarrer', ziel: 2 },              // Sammel Segen vom Pfarrer (Pfarrer antippen, ≥ 35 min wegen REGELN.pfarrerPauseSek)
  { art: 'voegel', ziel: 3 },               // Tippe Vögel an (jeder angetippte Vogel zählt, nicht nur neue Arten)
  { art: 'tempo', ziel: 2 },                // Aktiviere den Tempoboost (Tempo-Knopf, Evas Tempo zählt mit)
  { art: 'kollekte', ziel: 1 },             // Sammel den Kollektenkorb ein (Kollekten-Korb; zählt zusätzlich für „Öffne Truhen“)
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
