// INHALT: Charakter Josua – ultra seltene Karte (ab 0.32.0, Wunsch Lukas).
// Josua gehört zu keinem Ministry und steht im Dorfrand oben am Rosenbogen (Dorfeingang, design/dorfrand.js).
// Fähigkeit „Die Verteilung des verheißenen Landes an die Stämme“ (Wunsch Lukas): beim Prestige darf man Ministries
// frei wählen, die im neuen Durchlauf sicher dabei sind (Rest zufällig wie bisher). Logik: js/logik/josua.js.
// Karten gibt es aus allem, was ultra seltene Karten bringt (wie Elia/Eva).
// Name hier einfach ändern (die id bleibt, sonst geht der Spielstand verloren). Aussehen in design/aussehen.js.
export default {
  id: 'josua',
  name: 'Josua',
  seltenheit: 'ultraSelten',
  ministry: null,
  // Ab welchem Karten-Level was gilt (Steigerung Wunsch Lukas: „Auch Platz wählbar, später mehrere Ministries
  // wählbar, ein zweites ab Karten-Level 5“; übrige Stufen Vorschlag Claude). Jede Stufe gilt ab abLevel weiter.
  // ministries = so viele Ministries wählbar, platzWaehlbar = man bestimmt auch den Platz (1, 2, …).
  josuaStufen: [
    { abLevel: 1, ministries: 1 },
    { abLevel: 3, platzWaehlbar: true },
    { abLevel: 5, ministries: 2 },
    { abLevel: 8, ministries: 3 },
  ],
};
