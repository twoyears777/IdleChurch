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
  ],
};
