// INHALT: Charakter Abel – sehr seltene Karte (ab 0.57.0, Wunsch Lukas, 07.12.2026).
// Abel gehört zu keinem Ministry und steht auf dem Marktplatz. Er bringt alle x Stunden Segen – deutlich weniger als
// Kain, wenn Kain ihm die Gabe nimmt (Kain + Abel auf dem Feld: Abels Segen ruht, Kain bringt viel). Logik wie David
// (js/logik/zeitsegen.js), Sperre in js/logik/kain.js. Karten gibt es wie bei allen sehr seltenen Karten.
// Name hier einfach ändern (die id bleibt, sonst geht der Spielstand verloren). Aussehen in design/aussehen.js.
export default {
  id: 'abel',
  name: 'Abel',
  seltenheit: 'sehrSelten',
  ministry: null,
  // Segen alle x Minuten, pro Level (Eintrag 1 = Lv. 1). Vorschlag Claude (07.12.2026): Lv. 1 0,4 Segen/h, Lv. 10 7/h
  // (etwas über David, 6/h – sehr selten, aber Kain zusammen mit Abel lohnt sich mehr).
  zeitSegen: [
    { segen: 1, minuten: 150 },
    { segen: 1, minuten: 130 },
    { segen: 2, minuten: 150 },
    { segen: 2, minuten: 120 },
    { segen: 3, minuten: 120 },
    { segen: 3, minuten: 100 },
    { segen: 4, minuten: 90 },
    { segen: 5, minuten: 80 },
    { segen: 6, minuten: 70 },
    { segen: 7, minuten: 60 },
    // Lv. 11–30 (ab 0.86.0, Wunsch Lukas; Vorschlag Claude): halbe Steigerung je Level (Lv. 30 ≈ 14,3 pro Stunde)
    { segen: 8, minuten: 65 },
    { segen: 8, minuten: 62 },
    { segen: 9, minuten: 67 },
    { segen: 9, minuten: 64 },
    { segen: 9, minuten: 61 },
    { segen: 10, minuten: 65 },
    { segen: 10, minuten: 63 },
    { segen: 10, minuten: 60 },
    { segen: 11, minuten: 64 },
    { segen: 11, minuten: 62 },
    { segen: 12, minuten: 65 },
    { segen: 12, minuten: 63 },
    { segen: 12, minuten: 61 },
    { segen: 13, minuten: 64 },
    { segen: 13, minuten: 62 },
    { segen: 13, minuten: 61 },
    { segen: 14, minuten: 63 },
    { segen: 14, minuten: 62 },
    { segen: 14, minuten: 60 },
    { segen: 15, minuten: 63 },
  ],
};
