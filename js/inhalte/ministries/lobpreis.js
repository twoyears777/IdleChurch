// INHALT: Ministry 5 – Lobpreisgottesdienst
// Nur Werte und Namen. Aussehen (Symbol, Farben) steht in design/aussehen.js.
export default {
  id: 'lobpreis',
  name: 'Lobpreisgottesdienst',
  nr: 5,

  freischaltKosten: 3000000000,   // so viele Spenden kostet das Bauen
  basisKosten: 3000000000,
  kostenFaktor: 1.12,
  basisErtrag: 20000000,
  durchlaufSek: 90,

  automatisierenKosten: 30000000000,

  // Ministry-Karte: Level 2, 3, … (kosten Segen, bleiben bei Prestige).
  // ertrag = Spenden pro Durchlauf ×, tempo = Dauer eines Durchlaufs ×
  karte: {
    level: [
      { kosten: 10, ertrag: 2 },   // Level 2
      { kosten: 12, tempo: 0.8 },   // Level 3
      { kosten: 25, ertrag: 2 },   // Level 4
      { kosten: 30, tempo: 0.8 },   // Level 5
      { kosten: 50, ertrag: 3 },   // Level 6
      { kosten: 75, tempo: 0.75 },   // Level 7
      { kosten: 125, ertrag: 3 },   // Level 8
      { kosten: 250, ertrag: 5 },   // Level 9
    ],
  },
};
