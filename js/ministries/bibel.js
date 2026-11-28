// Ministry Stufe 1: Bibelstufe
// Hier stehen nur Werte und Texte. Zum Anpassen einfach die Zahlen ändern.
export default {
  id: 'bibel',
  name: 'Bibelstufe',
  stufe: 1,
  icon: '📖',
  farbe: '#3fbf9f',

  freischaltKosten: 0,   // 0 = von Anfang an da
  basisKosten: 4,        // Preis der ersten Stufe (in Spenden)
  kostenFaktor: 1.07,    // jede Stufe wird um 7 % teurer
  basisErtrag: 1,        // Spenden pro Zyklus und Stufe
  zyklusSek: 2,          // Dauer eines Zyklus in Sekunden

  // Verbesserungen auf der Ministry-Karte (kosten Segen, bleiben bei Prestige)
  karte: {
    mitarbeiter: { kosten: 1 },
    ausstattung: [
      { kosten: 2, faktor: 2 },
      { kosten: 5, faktor: 2 },
      { kosten: 10, faktor: 3 },
      { kosten: 25, faktor: 3 },
      { kosten: 50, faktor: 5 },
    ],
    tempo: [
      { kosten: 3, faktor: 0.8 },
      { kosten: 8, faktor: 0.8 },
      { kosten: 20, faktor: 0.75 },
    ],
  },
};
