// INHALT: Ministry 4 – Seniorennachmittag
// Nur Werte und Namen. Aussehen (Symbol, Farben) steht in design/aussehen.js.
export default {
  id: 'senioren',
  name: 'Seniorennachmittag',
  nr: 4,

  freischaltKosten: 8640,   // so viele Spenden kostet das Bauen
  basisKosten: 8640,
  kostenFaktor: 1.13,
  basisErtrag: 4320,
  durchlaufSek: 24,

  automatisierenKosten: 500000,

  // Verbesserungen auf der Ministry-Karte (kosten Segen, bleiben bei Prestige)
  karte: {
    ausstattung: [
      { kosten: 8, faktor: 2 },
      { kosten: 20, faktor: 2 },
      { kosten: 40, faktor: 3 },
      { kosten: 100, faktor: 3 },
      { kosten: 200, faktor: 5 },
    ],
    tempo: [
      { kosten: 10, faktor: 0.8 },
      { kosten: 24, faktor: 0.8 },
      { kosten: 60, faktor: 0.75 },
    ],
  },
};
