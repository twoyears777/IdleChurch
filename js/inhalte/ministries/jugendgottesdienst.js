// INHALT: Ministry – Jugendgottesdienst
// Name und Karte. Kosten, Ertrag und Dauer hängen am Platz (js/inhalte/plaetze.js),
// weil die Ministries in jedem Durchlauf auf anderen Plätzen stehen können.
// Aussehen (Symbol, Farben) steht in design/aussehen.js.
export default {
  id: 'jugendgottesdienst',
  name: 'Jugendgottesdienst',
  seltenheit: 'gewoehnlich',   // Seltenheit der Karte (Stufen in js/inhalte/regeln.js)

  // Ab 0.35.1 (Wunsch Lukas): Karten-Level geben keine Spenden-/Tempo-Boni mehr, sie verbessern nur die Gabe
  // (js/inhalte/pruefungen.js → GABEN). Höchstes Level: js/inhalte/regeln.js → ministryMaxLevel.
};
