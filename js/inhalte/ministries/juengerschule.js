// INHALT: Ministry – Jüngerschaftsschule (ab 1.12.0, Wunsch Lukas 20.12.2026)
// Erstes episches Ministry. Levelt NICHT über Karten/Segen, sondern über gelöste Jünger-Rätsel (js/inhalte/raetsel.js,
// js/logik/raetsel.js). Freigeschaltet mit dem ersten gelösten Rätsel. Kommt nie aus Truhen, Korb, Shop oder Trades.
// Hinter Schalter 'juengerschule' (js/inhalte/schalter.js): aus = Ministry, Rätsel und Gabe unsichtbar bzw. ohne Wirkung.
export default {
  id: 'juengerschule',
  name: 'Jüngerschaftsschule',
  seltenheit: 'episch',   // Seltenheit der Karte (Stufen in js/inhalte/regeln.js); Faktor ministrySeltenFaktor.episch
  start: false,
  nurRaetsel: true,       // Level kommt aus den gelösten Rätseln, keine Karten
  schalter: 'juengerschule',
};
