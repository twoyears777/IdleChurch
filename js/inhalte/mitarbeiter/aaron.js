// INHALT: Charakter Aaron – sehr seltene Karte (ab 0.62.0, Wunsch Lukas, Idee Claude 08.12.2026, 4. Mose 17).
// Aaron, Bruder von Mose und Mirjam, gehört zu keinem Ministry und steht am Dorfrand bei Mose (design/dorfrand.js).
// Fähigkeit „Der grünende Stab“: bringt alle x Minuten Segen (wie David, js/logik/zeitsegen.js).
// Geschwister-Bonus (REGELN.familienBoni → geschwister): Mose, Aaron und Mirjam auf dem Feld → Wartezeit ÷ faktor.
// Karten gibt es wie bei allen sehr seltenen Karten.
// Name hier einfach ändern (die id bleibt, sonst geht der Spielstand verloren). Aussehen in design/aussehen.js.
export default {
  id: 'aaron',
  name: 'Aaron',
  seltenheit: 'sehrSelten',
  ministry: null,
  // Segen alle x Minuten, pro Level (Eintrag 1 = Lv. 1). Vorschlag Claude (08.12.2026): zwischen David (Lv. 10 6/h)
  // und Abel (7/h); Lv. 1 0,4/h. Mit Geschwister-Bonus ×1,25.
  zeitSegen: [
    { segen: 1, minuten: 150 },
    { segen: 1, minuten: 140 },
    { segen: 2, minuten: 140 },
    { segen: 2, minuten: 120 },
    { segen: 3, minuten: 110 },
    { segen: 3, minuten: 95 },
    { segen: 4, minuten: 85 },
    { segen: 4, minuten: 70 },
    { segen: 5, minuten: 60 },
    { segen: 6, minuten: 55 },
    // Lv. 11–30 (ab 0.86.0, Wunsch Lukas; Vorschlag Claude): halbe Steigerung je Level (Lv. 30 ≈ 13,4 pro Stunde)
    { segen: 7, minuten: 61 },
    { segen: 8, minuten: 66 },
    { segen: 8, minuten: 63 },
    { segen: 8, minuten: 61 },
    { segen: 9, minuten: 65 },
    { segen: 9, minuten: 63 },
    { segen: 9, minuten: 60 },
    { segen: 10, minuten: 65 },
    { segen: 10, minuten: 62 },
    { segen: 10, minuten: 60 },
    { segen: 11, minuten: 64 },
    { segen: 11, minuten: 62 },
    { segen: 11, minuten: 60 },
    { segen: 12, minuten: 64 },
    { segen: 12, minuten: 62 },
    { segen: 13, minuten: 65 },
    { segen: 13, minuten: 63 },
    { segen: 13, minuten: 61 },
    { segen: 14, minuten: 64 },
    { segen: 14, minuten: 63 },
  ],
};
