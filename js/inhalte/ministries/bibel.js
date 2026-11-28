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

  automatisierenKosten: 500,   // Spenden fürs Automatisieren (braucht den Mitarbeiter)

  // Ministry-Karte: Level 2, 3, … (kosten Segen, bleiben bei Prestige).
  // ertrag = Spenden pro Durchlauf ×, tempo = Dauer eines Durchlaufs ×
  karte: {
    level: [
      { kosten: 2, ertrag: 2 },   // Level 2
      { kosten: 3, tempo: 0.8 },   // Level 3
      { kosten: 5, ertrag: 2 },   // Level 4
      { kosten: 8, tempo: 0.8 },   // Level 5
      { kosten: 10, ertrag: 3 },   // Level 6
      { kosten: 20, tempo: 0.75 },   // Level 7
      { kosten: 25, ertrag: 3 },   // Level 8
      { kosten: 50, ertrag: 5 },   // Level 9
    ],
  },
};
