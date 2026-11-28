// Ministry Stufe 2: Orgelgottesdienst
// Hier stehen nur Werte und Texte. Zum Anpassen einfach die Zahlen ändern.
export default {
  id: 'orgel',
  name: 'Orgelgottesdienst',
  stufe: 2,
  icon: '🎹',
  farbe: '#7b6cf0',

  freischaltKosten: 60,  // so viele Spenden kostet das Bauen
  basisKosten: 60,
  kostenFaktor: 1.15,
  basisErtrag: 90,
  zyklusSek: 8,

  karte: {
    mitarbeiter: { kosten: 3 },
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
