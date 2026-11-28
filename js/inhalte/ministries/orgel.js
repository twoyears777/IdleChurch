// INHALT: Ministry 2 – Orgelgottesdienst
// Nur Werte und Namen. Aussehen (Symbol, Farben) steht in design/aussehen.js.
export default {
  id: 'orgel',
  name: 'Orgelgottesdienst',
  nr: 2,

  freischaltKosten: 250,   // so viele Spenden kostet das Bauen
  basisKosten: 250,
  kostenFaktor: 1.15,
  basisErtrag: 40,
  durchlaufSek: 6,

  automatisierenKosten: 5000,

  // Ministry-Karte: Level 2, 3, … (kosten Segen, bleiben bei Prestige).
  // ertrag = Spenden pro Durchlauf ×, tempo = Dauer eines Durchlaufs ×
  karte: {
    level: [
      { kosten: 4, ertrag: 2 },   // Level 2
      { kosten: 5, tempo: 0.8 },   // Level 3
      { kosten: 10, ertrag: 2 },   // Level 4
      { kosten: 12, tempo: 0.8 },   // Level 5
      { kosten: 20, ertrag: 3 },   // Level 6
      { kosten: 30, tempo: 0.75 },   // Level 7
      { kosten: 50, ertrag: 3 },   // Level 8
      { kosten: 100, ertrag: 5 },   // Level 9
    ],
  },
};
