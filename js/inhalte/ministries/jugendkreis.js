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

  // Verbesserungen auf der Ministry-Karte (kosten Segen, bleiben bei Prestige)
  karte: {
    ausstattung: [
      { kosten: 6, faktor: 2 },
      { kosten: 15, faktor: 2 },
      { kosten: 30, faktor: 3 },
      { kosten: 75, faktor: 3 },
      { kosten: 150, faktor: 5 },
    ],
    tempo: [
      { kosten: 8, faktor: 0.8 },
      { kosten: 18, faktor: 0.8 },
      { kosten: 45, faktor: 0.75 },
    ],
  },
};
