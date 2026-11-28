// INHALT: Ministry 5 – Lobpreisgottesdienst
// Nur Werte und Namen. Aussehen (Symbol, Farben) steht in design/aussehen.js.
export default {
  id: 'lobpreis',
  name: 'Lobpreisgottesdienst',
  nr: 5,

  freischaltKosten: 103680,   // so viele Spenden kostet das Bauen
  basisKosten: 103680,
  kostenFaktor: 1.12,
  basisErtrag: 51840,
  durchlaufSek: 48,

  automatisierenKosten: 1200000,

  // Verbesserungen auf der Ministry-Karte (kosten Segen, bleiben bei Prestige)
  karte: {
    ausstattung: [
      { kosten: 10, faktor: 2 },
      { kosten: 25, faktor: 2 },
      { kosten: 50, faktor: 3 },
      { kosten: 125, faktor: 3 },
      { kosten: 250, faktor: 5 },
    ],
    tempo: [
      { kosten: 12, faktor: 0.8 },
      { kosten: 30, faktor: 0.8 },
      { kosten: 75, faktor: 0.75 },
    ],
  },
};
