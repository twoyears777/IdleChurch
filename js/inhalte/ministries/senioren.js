// INHALT: Ministry 4 – Seniorennachmittag
// Nur Werte und Namen. Aussehen (Symbol, Farben) steht in design/aussehen.js.
export default {
  id: 'senioren',
  name: 'Seniorennachmittag',
  nr: 4,

  freischaltKosten: 15000000,   // so viele Spenden kostet das Bauen
  basisKosten: 15000000,
  kostenFaktor: 1.13,
  basisErtrag: 200000,
  durchlaufSek: 40,

  automatisierenKosten: 150000000,

  // Ministry-Karte: Level 2, 3, … (kosten Segen, bleiben bei Prestige).
  // ertrag = Spenden pro Durchlauf ×, tempo = Dauer eines Durchlaufs ×
  karte: {
    level: [
      { kosten: 8, ertrag: 2 },   // Level 2
      { kosten: 10, tempo: 0.8 },   // Level 3
      { kosten: 20, ertrag: 2 },   // Level 4
      { kosten: 24, tempo: 0.8 },   // Level 5
      { kosten: 40, ertrag: 3 },   // Level 6
      { kosten: 60, tempo: 0.75 },   // Level 7
      { kosten: 100, ertrag: 3 },   // Level 8
      { kosten: 200, ertrag: 5 },   // Level 9
    ],
  },
};
