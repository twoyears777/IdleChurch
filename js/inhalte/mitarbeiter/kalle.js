// INHALT: Charakter Kritzel-Kalle – Event-Karte der Kritzel-Kirche (ab 0.82.0, Wunsch Lukas 10.12.2026).
// Sehr selten, gehört zu keinem Ministry. Karten nur während des Events aus den Truhen (event), danach bleibt er in der
// Sammlung. Figur UND Karte sind selbst gezeichnet – auch im normalen Spiel (Stilbruch gewollt, Lukas): eigener
// Kartenrahmen und Hintergrund (design/aussehen.js → MITARBEITER_FARBEN.kalle, Bilder werkzeuge/kritzel/bauen.py).
// Fähigkeit wie Ester (Lukas): alle Ministries schneller.
export default {
  id: 'kalle',
  name: 'Kritzel-Kalle',
  seltenheit: 'sehrSelten',
  ministry: null,
  event: 'kritzel-2026',
  // Geschwindigkeit aller Ministries × (start + proLevel × (Level − 1)): Lv. 1 ×2, +0,1 pro Level – Werte wie Ester
  // (Vorschlag Claude, Lukas: „wie Ester“; BALANCING-PRUEFEN).
  alleGeschwindigkeit: { start: 2, proLevel: 0.1 },
};
