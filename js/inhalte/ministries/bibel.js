// INHALT: Ministry 1 – Bibelstunde
// Nur Werte und Namen. Aussehen (Symbol, Farben) steht in design/aussehen.js.
export default {
  id: 'bibel',
  name: 'Bibelstunde',
  nr: 1,

  freischaltKosten: 0,   // 0 = von Anfang an da
  basisKosten: 4,         // Preis der nächsten Stufe am Anfang
  kostenFaktor: 1.07,     // jede Stufe wird so viel teurer (1.07 = +7 %)
  basisErtrag: 1,          // Spenden pro Durchlauf und Stufe
  durchlaufSek: 2,         // Dauer eines Durchlaufs in Sekunden

  automatisierenKosten: 1000,   // Spenden fürs Automatisieren (braucht den Mitarbeiter)

  // Verbesserungen auf der Ministry-Karte (kosten Segen, bleiben bei Prestige)
  karte: {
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
