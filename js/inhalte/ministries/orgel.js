// INHALT: Ministry 2 – Orgelgottesdienst
// Nur Werte und Namen. Aussehen (Symbol, Farben) steht in design/aussehen.js.
export default {
  id: 'orgel',
  name: 'Orgelgottesdienst',
  nr: 2,

  freischaltKosten: 60,   // so viele Spenden kostet das Bauen
  basisKosten: 60,
  kostenFaktor: 1.15,
  basisErtrag: 60,
  durchlaufSek: 6,

  automatisierenKosten: 15000,

  // Verbesserungen auf der Ministry-Karte (kosten Segen, bleiben bei Prestige)
  karte: {
    ausstattung: [
      { kosten: 4, faktor: 2 },
      { kosten: 10, faktor: 2 },
      { kosten: 20, faktor: 3 },
      { kosten: 50, faktor: 3 },
      { kosten: 100, faktor: 5 },
    ],
    tempo: [
      { kosten: 5, faktor: 0.8 },
      { kosten: 12, faktor: 0.8 },
      { kosten: 30, faktor: 0.75 },
    ],
  },
};
