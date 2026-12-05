// INHALT: Ministry – Kirchencafé (ab 0.44.0, Wunsch Lukas 05.12.2026; ersetzt dieselbe Karte von 0.16.0, Level bleiben)
// Name und Karte. Kosten, Ertrag und Dauer hängen am Platz (js/inhalte/plaetze.js).
// start: false = nicht von Anfang an dabei. Erst wenn man die Karte gezogen hat (Truhe, Korb, Prestige …),
// kommt das Ministry bei einem Prestige in die Auswahl.
// Seltene Ministries sind etwas stärker: Faktor in js/inhalte/regeln.js → ministrySeltenFaktor.
export default {
  id: 'kirchencafe',
  name: 'Kirchencafé',
  seltenheit: 'selten',   // Seltenheit der Karte (Stufen in js/inhalte/regeln.js)
  start: false,
  // ab 0.20.0 (Wunsch Lukas, Zahlen Vorschlag Claude): Start-Dauer ×3,0 statt ×1,1; Spenden pro Durchlauf ×2,45
  // (= Dauer-Faktor ÷ 1,1 × 0,9, also leicht unter Ausgleich, damit die Einnahmen pro Sekunde nur wenig sinken)
  startDauerFaktor: 3.0,
  startSpendenFaktor: 2.45,

  // Ab 0.35.1 (Wunsch Lukas): Karten-Level geben keine Spenden-/Tempo-Boni mehr, sie verbessern nur die Gabe
  // (js/inhalte/pruefungen.js → GABEN). Höchstes Level: js/inhalte/regeln.js → ministryMaxLevel.
};
