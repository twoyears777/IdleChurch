// INHALT: Ministry – Missionsflieger (ab 1.32.1, Wunsch Lukas 29.12.2026: neue Ministries in verschiedenen Seltenheiten)
// Gabe „Rückenwind“: der Flieger überfliegt die Karte, danach laufen alle Ministries kurz schneller (js/logik/rueckenwind.js).
// Hinter Schalter 'neueministries' (js/inhalte/schalter.js): aus = keine Karte aus Truhen, Shop und Trades, nicht in Sammlung
// und Auswahl, Gabe ohne Wirkung. Schon gezogene Karten bleiben gespeichert.
// Bilder aus dem 3D-Baukasten (werkzeuge/ministries/LIES-MICH.md). start: false = erst mit der Karte dabei.
export default {
  id: 'missionsflieger',
  name: 'Missionsflieger',
  seltenheit: 'ultraSelten', // erstes Ministry dieser Seltenheit
  start: false,
  schalter: 'neueministries',
};
