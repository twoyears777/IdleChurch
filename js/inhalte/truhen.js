// INHALT: Truhen im Shop (ab 0.8.0). Nur Werte, keine Logik.
// Namen und Beschreibungen stehen in texte.js → shop, Bilder in design/assets.js → truhen.
// Neue Truhe (z. B. Eisen, Silber): einfach einen Eintrag anhängen und in texte.js einen Namen eintragen.
//  preisSegen     = so viel Segen kostet die Truhe
//  karten         = so viele zufällige Karten sind drin (aus den freigeschalteten Karten)
//  spendenChance  = Chance, dass zusätzlich Spenden drin sind (0,3 = 30 %)
//  spendenMinuten = so viele Minuten des aktuellen Ertrags aller gebauten Ministries
//  selteneChance  = Chance je Karte, dass sie eine seltene Karte ist (0,05 = 5 %); fehlt sie, gibt es keine seltenen
// Holztruhe: Entscheidung Lukas, 28.11.2026 (Vorschlag Claude).

// Kollekten-Korb (ab 0.8.0-2): einmal pro Stunde gratis im Shop. Name und Wunsch Lukas, 28.11.2026.
//  abstandMinuten = so lange nach dem Abholen, bis der nächste Korb bereit ist
//  karten         = so viele zufällige Karten sind drin (Vorschlag Claude: wie bei der Holztruhe)
//  segenMin/Max   = zufällig so viel Segen (1–3, Entscheidung Lukas)
//  selteneChance  = Chance je Karte auf eine seltene Karte (ab 0.9.0-7: 1 %, kleiner als die Eisentruhe; Entscheidung Lukas, 29.11.2026, Wert Vorschlag Claude)
// Körbe sammeln sich nicht an: Es wartet höchstens einer (Entscheidung Lukas).
export const KOLLEKTEN_KORB = { id: 'korb', abstandMinuten: 60, karten: 3, segenMin: 1, segenMax: 3, selteneChance: 0.01 };

export const TRUHEN = [
  { id: 'holz', preisSegen: 10, karten: 5, spendenChance: 0.3, spendenMinuten: 10 },
  // Eisentruhe (ab 0.8.0-3): Wunsch Lukas „bessere Truhe mit geringer Chance auf Selten“,
  // Werte Entscheidung Lukas, 28.11.2026 (Vorschlag Claude).
  { id: 'eisen', preisSegen: 30, karten: 10, spendenChance: 0.5, spendenMinuten: 20, selteneChance: 0.05 },
];
