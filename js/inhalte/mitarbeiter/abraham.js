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
  ],
};
