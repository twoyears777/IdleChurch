// INHALT: Ministry – Livestream (ab 1.32.1, Wunsch Lukas 29.12.2026: neue Ministries in verschiedenen Seltenheiten)
// Gabe „Mediathek“: mehr Offline-Stunden (js/inhalte/pruefungen.js → GABEN, js/logik/spiel.js → offlineMaxStunden).
// Hinter Schalter 'neueministries' (js/inhalte/schalter.js): aus = keine Karte aus Truhen, Shop und Trades, nicht in Sammlung
// und Auswahl, Gabe ohne Wirkung. Schon gezogene Karten bleiben gespeichert.
// Bilder aus dem 3D-Baukasten (werkzeuge/ministries/LIES-MICH.md). start: false = erst mit der Karte dabei.
export default {
  id: 'livestream',
  name: 'Livestream',
  seltenheit: 'sehrSelten', // erstes Ministry dieser Seltenheit
  start: false,
  schalter: 'neueministries',
};
