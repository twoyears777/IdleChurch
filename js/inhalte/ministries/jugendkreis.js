// INHALT: Ministry 3 – Jugendkreis
// Nur Werte und Namen. Aussehen (Symbol, Farben) steht in design/aussehen.js.
export default {
  id: 'jugendkreis',
  name: 'Jugendkreis',
  nr: 3,

  freischaltKosten: 250000,   // so viele Spenden kostet das Bauen
  basisKosten: 250000,
  kostenFaktor: 1.14,
  basisErtrag: 2500,
  durchlaufSek: 15,

  automatisierenKosten: 1500000,

  // Ministry-Karte: Level 2, 3, … (kosten Segen, bleiben bei Prestige).
  // ertrag = Spenden pro Durchlauf ×, tempo = Dauer eines Durchlaufs ×
  karte: {
    level: [
      { kosten: 6, ertrag: 2 },   // Level 2
      { kosten: 8, tempo: 0.8 },   // Level 3
      { kosten: 15, ertrag: 2 },   // Level 4
      { kosten: 18, tempo: 0.8 },   // Level 5
      { kosten: 30, ertrag: 3 },   // Level 6
      { kosten: 45, tempo: 0.75 },   // Level 7
      { kosten: 75, ertrag: 3 },   // Level 8
      { kosten: 150, ertrag: 5 },   // Level 9
    ],
  },
};
