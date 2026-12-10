// INHALT: Charakter Josua – ultra seltene Karte (ab 0.32.0, Wunsch Lukas).
// Josua gehört zu keinem Ministry und steht im Dorfrand oben am Rosenbogen (Dorfeingang, design/dorfrand.js).
// Fähigkeit „Die Verteilung des verheißenen Landes an die Stämme“ (Titel Wunsch Lukas). Ab 0.35.0: Prüfungen neu würfeln
// oder streichen (Vorschlag Claude; bis 0.34.0 Ministries beim Prestige wählen). Logik: js/logik/josua.js.
// Karten gibt es aus allem, was ultra seltene Karten bringt (wie Elia/Eva).
// Name hier einfach ändern (die id bleibt, sonst geht der Spielstand verloren). Aussehen in design/aussehen.js.
export default {
  id: 'josua',
  name: 'Josua',
  seltenheit: 'ultraSelten',
  ministry: null,
  // Ab welchem Karten-Level was gilt. Bis 0.34.0 (Wunsch Lukas): Ministries beim Prestige wählen. Ab 0.35.0 wählt jeder
  // seine Ministries selbst, deshalb neu (Vorschlag Claude): auf der Seite „Neuer Durchlauf“ Prüfungen neu würfeln
  // (neuWuerfeln = so oft pro Durchlauf) und eine Prüfung ganz streichen (streichen = so viele). Jede Stufe gilt ab abLevel weiter.
  josuaStufen: [
    { abLevel: 1, neuWuerfeln: 1 },
    { abLevel: 3, neuWuerfeln: 2 },
    { abLevel: 5, streichen: 1 },
    { abLevel: 8, neuWuerfeln: 3 },
    // ab 0.86.0 (Wunsch Lukas, Karten bis Lv. 30; Vorschlag Claude)
    { abLevel: 20, neuWuerfeln: 4 },
    { abLevel: 30, streichen: 2 },
  ],
  // ab 0.86.1 (Wunsch Lukas 10.12.2026: „irgendwie kreativ fortsetzen“; Auswahl Lukas: „Streichen + Segen“, Zahlen Vorschlag Claude):
  // „Die Mauern fallen“ (Jericho) – eine Prüfung streichen und dafür mauernSegen Segen bekommen. Nur mit Schalter „gabenneu“.
  gabenNeu: {
    josuaStufen: [
      { abLevel: 1, neuWuerfeln: 1 },
      { abLevel: 3, neuWuerfeln: 2 },
      { abLevel: 5, streichen: 1 },
      { abLevel: 8, neuWuerfeln: 3 },
      { abLevel: 15, mauern: 1, mauernSegen: 10 },
      { abLevel: 20, neuWuerfeln: 4 },
      { abLevel: 25, mauern: 2, mauernSegen: 10 },
      { abLevel: 30, streichen: 2 },
    ],
  },
};
