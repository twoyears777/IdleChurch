// INHALT: Charakter Engel Gabriel – Event-Karte Weihnachten 2026 (ab 0.24.0, Wunsch Lukas).
// Sehr Selten, steht auf dem Marktplatz. Bringt wie König David ab und zu Segen über dem Kopf zum Antippen.
// Karten nur während des Events aus den Truhen (event), danach bleibt er in der Sammlung.
export default {
  id: 'gabriel',
  name: 'Engel Gabriel',
  seltenheit: 'sehrSelten',
  ministry: null,
  event: 'weihnachten-2026',
  // Segen alle x Minuten pro Level (Vorschlag Claude, bestätigt Lukas)
  zeitSegen: [
    { segen: 2, minuten: 150 },
    { segen: 2, minuten: 135 },
    { segen: 3, minuten: 120 },
    { segen: 3, minuten: 110 },
    { segen: 4, minuten: 100 },
    { segen: 4, minuten: 90 },
    { segen: 5, minuten: 80 },
    { segen: 6, minuten: 75 },
    { segen: 7, minuten: 70 },
    { segen: 8, minuten: 60 },
  ],
};
