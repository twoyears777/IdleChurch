// INHALT: Charakter Zachäus – gewöhnliche Karte (ab 0.18.0, Wunsch Lukas, 29.11.2026).
// Zachäus gehört zur Krabbelgruppe. Ab 0.55.0 (Wunsch Lukas) ist er ihr Mitarbeiter („Treuer Diener“ wie Hanna,
// Simon & Co.): Spenden + Tempo nach den Mitarbeiter-Leveln (js/logik/formeln.js → mitarbeiterBoni).
// Bis 0.54.0 war er ein Gast (stehtBei) mit ministryBonus ×1,3 + 0,1 pro Level („Stammgast“ wie Lazarus).
// Karten gibt es wie bei allen gewöhnlichen Karten (Truhen, Korb, Prestige, Daniel).
// Name hier einfach ändern (die id bleibt, sonst geht der Spielstand verloren). Aussehen in design/aussehen.js.
export default {
  id: 'zachaeus',
  name: 'Zachäus',
  seltenheit: 'gewoehnlich',
  ministry: 'krabbelgruppe',   // für dieses Ministry zuständig (ab 0.55.0)
};
