// INHALT: Charakter Abraham – erste Karte der Seltenheit „Sehr Selten“ (ab 0.15.0, Wunsch Lukas, 29.11.2026).
// Abraham gehört zu keinem Ministry. Er steht im Charakter-Bereich unter dem ersten Ministry (bei David, Maria, Daniel)
// und bringt in festen Abständen eine zufällige SELTENE Karte (aus allen seltenen Karten, auch noch nicht
// freigeschalteten – wie bei Daniel), die über seinem Kopf erscheint und per Antippen eingesammelt wird.
// Abraham-Karten selbst gibt es nur aus der Silbertruhe (Entscheidung Lukas, 29.11.2026).
// Name hier einfach ändern (die id bleibt, sonst geht der Spielstand verloren). Aussehen in design/aussehen.js.
export default {
  id: 'abraham',
  name: 'Abraham',
  seltenheit: 'sehrSelten',
  ministry: null,
  kartenSeltenheit: 'selten', // welche Karten er bringt (Daniel: gewöhnliche)
  // Karten alle x Minuten, pro Level (Eintrag 1 = Lv. 1). Lv. 1: 1 seltene Karte alle 12 h (Wunsch Lukas),
  // danach weniger Zeit oder mehr Karten bis Lv. 10: 2 Karten alle 8 h (Vorschlag Claude, bestätigt Lukas 29.11.2026).
  zeitKarten: [
    { karten: 1, minuten: 720 },
    { karten: 1, minuten: 660 },
    { karten: 1, minuten: 600 },
    { karten: 1, minuten: 540 },
    { karten: 1, minuten: 480 },
    { karten: 2, minuten: 720 },
    { karten: 2, minuten: 660 },
    { karten: 2, minuten: 600 },
    { karten: 2, minuten: 540 },
    { karten: 2, minuten: 480 },
    // Lv. 11–30 (ab 0.86.0, Wunsch Lukas; Vorschlag Claude): halbe Steigerung je Level (Lv. 30 ≈ 0,4 pro Stunde)
    { karten: 2, minuten: 463 },
    { karten: 2, minuten: 447 },
    { karten: 2, minuten: 432 },
    { karten: 2, minuten: 418 },
    { karten: 2, minuten: 405 },
    { karten: 2, minuten: 393 },
    { karten: 2, minuten: 381 },
    { karten: 2, minuten: 370 },
    { karten: 2, minuten: 360 },
    { karten: 2, minuten: 350 },
    { karten: 2, minuten: 341 },
    { karten: 2, minuten: 332 },
    { karten: 2, minuten: 324 },
    { karten: 2, minuten: 316 },
    { karten: 2, minuten: 309 },
    { karten: 2, minuten: 301 },
    { karten: 2, minuten: 295 },
    { karten: 2, minuten: 288 },
    { karten: 2, minuten: 282 },
    { karten: 2, minuten: 276 },
  ],
  // ab 0.87.1 (Wunsch Lukas 10.12.2026, Notizen in der Charakter-Übersicht; Zahlen Vorschlag Claude, Go Lukas):
  // neue Werte, gelten nur mit Schalter „gabenneu“ (js/logik/gabenneu.js), sonst die Werte oben.
  gabenNeu: {
    zeitKarten: [
      { karten: 1, minuten: 600 },
      { karten: 1, minuten: 570 },
      { karten: 1, minuten: 540 },
      { karten: 1, minuten: 510 },
      { karten: 1, minuten: 480 },
      { karten: 2, minuten: 720 },
      { karten: 2, minuten: 660 },
      { karten: 2, minuten: 600 },
      { karten: 2, minuten: 540 },
      { karten: 2, minuten: 480 },
      { karten: 2, minuten: 463 },
      { karten: 2, minuten: 447 },
      { karten: 2, minuten: 432 },
      { karten: 2, minuten: 418 },
      { karten: 2, minuten: 405 },
      { karten: 2, minuten: 393 },
      { karten: 2, minuten: 381 },
      { karten: 2, minuten: 370 },
      { karten: 2, minuten: 360 },
      { karten: 2, minuten: 350 },
      { karten: 2, minuten: 341 },
      { karten: 2, minuten: 332 },
      { karten: 2, minuten: 324 },
      { karten: 2, minuten: 316 },
      { karten: 2, minuten: 309 },
      { karten: 2, minuten: 301 },
      { karten: 2, minuten: 295 },
      { karten: 2, minuten: 288 },
      { karten: 2, minuten: 282 },
      { karten: 2, minuten: 276 },
    ],
  },
};
