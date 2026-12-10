// INHALT: Charakter Kain – seltene Karte (ab 0.57.0, Wunsch Lukas, 07.12.2026).
// Kain gehört zu keinem Ministry und steht auf dem Marktplatz. Fähigkeit (Wunsch Lukas): Ist Abel gleichzeitig auf dem
// Feld (im Durchlauf gewählt), verliert Abel alle seine Boni und Kain bringt alle x Stunden viel Segen. Ist Abel nicht
// auf dem Feld, bewirkt Kain nichts. Logik: js/logik/kain.js (Sperre) + js/logik/zeitsegen.js (Segen nach Zeit).
// Karten gibt es wie bei allen seltenen Karten.
// Name hier einfach ändern (die id bleibt, sonst geht der Spielstand verloren). Aussehen in design/aussehen.js.
export default {
  id: 'kain',
  name: 'Kain',
  seltenheit: 'selten',
  ministry: null,
  braucht: 'abel',   // wirkt nur, wenn dieser Charakter auch auf dem Feld ist
  nimmtGabe: 'abel', // … und nimmt ihm dann alle Boni
  // Segen alle x Minuten, pro Level (Eintrag 1 = Lv. 1). Vorschlag Claude (07.12.2026): Kain + Abel (2 Plätze) bringen
  // ca. 2,5× so viel wie Abel allein, auf Lv. 10 (15/h) nur knapp mehr als Abel + David (13/h) oder Gabriel + David (14/h).
  zeitSegen: [
    { segen: 3, minuten: 180 },
    { segen: 3, minuten: 160 },
    { segen: 4, minuten: 150 },
    { segen: 5, minuten: 140 },
    { segen: 6, minuten: 120 },
    { segen: 7, minuten: 105 },
    { segen: 9, minuten: 90 },
    { segen: 10, minuten: 80 },
    { segen: 12, minuten: 70 },
    { segen: 15, minuten: 60 },
    // Lv. 11–30 (ab 0.86.0, Wunsch Lukas; Vorschlag Claude): halbe Steigerung je Level (Lv. 30 ≈ 30,6 pro Stunde)
    { segen: 16, minuten: 61 },
    { segen: 17, minuten: 62 },
    { segen: 18, minuten: 62 },
    { segen: 19, minuten: 63 },
    { segen: 19, minuten: 60 },
    { segen: 20, minuten: 61 },
    { segen: 21, minuten: 62 },
    { segen: 22, minuten: 62 },
    { segen: 22, minuten: 60 },
    { segen: 23, minuten: 61 },
    { segen: 24, minuten: 61 },
    { segen: 25, minuten: 62 },
    { segen: 26, minuten: 62 },
    { segen: 26, minuten: 60 },
    { segen: 27, minuten: 61 },
    { segen: 28, minuten: 61 },
    { segen: 29, minuten: 62 },
    { segen: 29, minuten: 60 },
    { segen: 30, minuten: 60 },
    { segen: 31, minuten: 61 },
  ],
  // ab 0.88.1 (Wunsch Lukas 10.12.2026, Notizen in der Charakter-Übersicht; Zahlen Vorschlag Claude, Go Lukas):
  // neue Werte, gelten nur mit Schalter „gabenneu“ (js/logik/gabenneu.js), sonst die Werte oben.
  gabenNeu: {
    zeitSegen: [
      { segen: 6, minuten: 120 },
      { segen: 7, minuten: 120 },
      { segen: 7, minuten: 105 },
      { segen: 8, minuten: 105 },
      { segen: 9, minuten: 105 },
      { segen: 9, minuten: 90 },
      { segen: 10, minuten: 90 },
      { segen: 11, minuten: 80 },
      { segen: 12, minuten: 70 },
      { segen: 15, minuten: 60 },
      { segen: 16, minuten: 61 },
      { segen: 17, minuten: 62 },
      { segen: 18, minuten: 62 },
      { segen: 19, minuten: 63 },
      { segen: 19, minuten: 60 },
      { segen: 20, minuten: 61 },
      { segen: 21, minuten: 62 },
      { segen: 22, minuten: 62 },
      { segen: 22, minuten: 60 },
      { segen: 23, minuten: 61 },
      { segen: 24, minuten: 61 },
      { segen: 25, minuten: 62 },
      { segen: 26, minuten: 62 },
      { segen: 26, minuten: 60 },
      { segen: 27, minuten: 61 },
      { segen: 28, minuten: 61 },
      { segen: 29, minuten: 62 },
      { segen: 29, minuten: 60 },
      { segen: 30, minuten: 60 },
      { segen: 31, minuten: 61 },
    ],
  },
};
