// INHALT: Ministry – Gemischte Jungschar (ab 0.16.0, Wunsch Lukas 29.11.2026)
// Name und Karte. Kosten, Ertrag und Dauer hängen am Platz (js/inhalte/plaetze.js).
// start: false = nicht von Anfang an dabei. Erst wenn man die Karte gezogen hat (Truhe, Korb, Prestige …),
// kommt das Ministry bei einem Prestige in die Auswahl.
// Seltene Ministries sind etwas stärker: Faktor in js/inhalte/regeln.js → ministrySeltenFaktor.
export default {
  id: 'jungschar',
  name: 'Gemischte Jungschar',
  seltenheit: 'selten',   // Seltenheit der Karte (Stufen in js/inhalte/regeln.js)
  start: false,

  // Ab 0.35.1 (Wunsch Lukas): Karten-Level geben keine Spenden-/Tempo-Boni mehr, sie verbessern nur die Gabe
  // (js/inhalte/pruefungen.js → GABEN). Höchstes Level: js/inhalte/regeln.js → ministryMaxLevel.
};
