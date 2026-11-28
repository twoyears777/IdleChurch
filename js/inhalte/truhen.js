// INHALT: Truhen im Shop (ab 0.8.0). Nur Werte, keine Logik.
// Namen und Beschreibungen stehen in texte.js → shop, Bilder in design/assets.js → truhen.
// Neue Truhe (z. B. Eisen, Silber): einfach einen Eintrag anhängen und in texte.js einen Namen eintragen.
//  preisSegen     = so viel Segen kostet die Truhe
//  karten         = so viele zufällige Karten sind drin (aus den freigeschalteten Karten)
//  spendenChance  = Chance, dass zusätzlich Spenden drin sind (0,3 = 30 %)
//  spendenMinuten = so viele Minuten des aktuellen Ertrags aller gebauten Ministries
// Holztruhe: Entscheidung Lukas, 28.11.2026 (Vorschlag Claude).

export const TRUHEN = [
  { id: 'holz', preisSegen: 10, karten: 5, spendenChance: 0.3, spendenMinuten: 10 },
];
