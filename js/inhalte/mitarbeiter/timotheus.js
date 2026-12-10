// INHALT: Charakter Timotheus – gewöhnliche Karte (ab 0.18.0, Wunsch Lukas, 29.11.2026).
// Timotheus gehört zu keinem Ministry. Er steht im Charakter-Bereich unter dem ersten Ministry und bringt in festen
// Abständen Spenden: so viel, wie alle automatisierten Ministries zusammen gerade pro Sekunde bringen,
// hochgerechnet auf `hochrechnung` Minuten. Die Spenden erscheinen über seinem Kopf und werden angetippt (wie bei David).
// Der Betrag wird beim Abholen berechnet. Karten gibt es wie bei allen gewöhnlichen Karten (Truhen, Korb, Prestige, Daniel).
// Name hier einfach ändern (die id bleibt, sonst geht der Spielstand verloren). Aussehen in design/aussehen.js.
export default {
  id: 'timotheus',
  name: 'Timotheus',
  seltenheit: 'gewoehnlich',
  ministry: null,
  // pro Level (Eintrag 1 = Lv. 1): alle `minuten` Spenden für `hochrechnung` Minuten.
  // Lv. 1: alle 12 h, 30 min (Wunsch Lukas); bis Lv. 10: alle 6 h, 120 min, gleichmäßig dazwischen
  // (Vorschlag Claude, entschieden von Lukas 29.11.2026).
  zeitSpenden: [
    { minuten: 720, hochrechnung: 30 },
    { minuten: 680, hochrechnung: 40 },
    { minuten: 640, hochrechnung: 50 },
    { minuten: 600, hochrechnung: 60 },
    { minuten: 560, hochrechnung: 70 },
    { minuten: 520, hochrechnung: 80 },
    { minuten: 480, hochrechnung: 90 },
    { minuten: 440, hochrechnung: 100 },
    { minuten: 400, hochrechnung: 110 },
    { minuten: 360, hochrechnung: 120 },
    // Lv. 11–30 (ab 0.86.0, Wunsch Lukas; Vorschlag Claude): halbe Steigerung, je Level 5 min seltener und +3 min (Lv. 30: alle 4 h 20 min, 180 min)
    { minuten: 355, hochrechnung: 123 },
    { minuten: 350, hochrechnung: 126 },
    { minuten: 345, hochrechnung: 129 },
    { minuten: 340, hochrechnung: 132 },
    { minuten: 335, hochrechnung: 135 },
    { minuten: 330, hochrechnung: 138 },
    { minuten: 325, hochrechnung: 141 },
    { minuten: 320, hochrechnung: 144 },
    { minuten: 315, hochrechnung: 147 },
    { minuten: 310, hochrechnung: 150 },
    { minuten: 305, hochrechnung: 153 },
    { minuten: 300, hochrechnung: 156 },
    { minuten: 295, hochrechnung: 159 },
    { minuten: 290, hochrechnung: 162 },
    { minuten: 285, hochrechnung: 165 },
    { minuten: 280, hochrechnung: 168 },
    { minuten: 275, hochrechnung: 171 },
    { minuten: 270, hochrechnung: 174 },
    { minuten: 265, hochrechnung: 177 },
    { minuten: 260, hochrechnung: 180 },
  ],
};
