// INHALT: Ministry – Seniorennachmittag
// Name und Karte. Kosten, Ertrag und Dauer hängen am Platz (js/inhalte/plaetze.js),
// weil die Ministries in jedem Durchlauf auf anderen Plätzen stehen können.
// Aussehen (Symbol, Farben) steht in design/aussehen.js.
export default {
  id: 'senioren',
  name: 'Seniorennachmittag',
  seltenheit: 'gewoehnlich',   // Seltenheit der Karte (Stufen in js/inhalte/regeln.js)
  start: false,   // ab 0.16.0 (Lukas): erst mit der Karte in der Auswahl; wer ihn schon hat, behält ihn
  // ab 0.20.0 (Wunsch Lukas, Zahlen Vorschlag Claude): Start-Dauer ×5,0 statt ×1,1; Spenden pro Durchlauf ×4,09
  // (= Dauer-Faktor ÷ 1,1 × 0,9, also leicht unter Ausgleich, damit die Einnahmen pro Sekunde nur wenig sinken)
  startDauerFaktor: 5.0,
  startSpendenFaktor: 4.09,

  // Ab 0.35.1 (Wunsch Lukas): Karten-Level geben keine Spenden-/Tempo-Boni mehr, sie verbessern nur die Gabe
  // (js/inhalte/pruefungen.js → GABEN). Höchstes Level: js/inhalte/regeln.js → ministryMaxLevel.
};
