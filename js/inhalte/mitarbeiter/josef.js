// INHALT: Charakter Josef – Event-Karte Weihnachten 2026 (ab 0.24.0, Wunsch Lukas).
// Steht auf dem Marktplatz bei Maria und verstärkt ihren Bonus (nur wenn man Maria hat).
// Karten nur während des Events aus den Truhen (event), danach bleibt er in der Sammlung.
export default {
  id: 'josef',
  name: 'Josef',
  seltenheit: 'selten',
  ministry: null,
  event: 'weihnachten-2026',
  // Marias Wert + (start + proLevel × (Level − 1)): Lv. 1 +0,1, Lv. 10 +0,55 (Vorschlag Claude, bestätigt Lukas)
  mariaBonus: { charakter: 'maria', start: 0.1, proLevel: 0.05 },
  // ab 0.86.1 (Wunsch Lukas 10.12.2026, Notizen in der Charakter-Übersicht; Zahlen Vorschlag Claude, Go Lukas):
  // neue Werte, gelten nur mit Schalter „gabenneu“ (js/logik/gabenneu.js), sonst die Werte oben.
  gabenNeu: {
    mariaBonus: { charakter: 'maria', start: 0.2, proLevel: 0.08 },
  },
};
