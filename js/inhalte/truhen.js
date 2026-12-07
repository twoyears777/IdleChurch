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
export const KOLLEKTEN_KORB = { id: 'korb', abstandMinuten: 60, karten: 5, segenMin: 3, segenMax: 6, selteneChance: 0.01 };

// Aufwertung (ab 0.41.0, Wunsch Lukas „jede Truhe kann sich mit einer kleinen Wahrscheinlichkeit zur nächst besseren verbessern“):
//  aufwertZu     = id der nächstbesseren Truhe; man zahlt den eigenen Preis und bekommt deren Inhalt
//  aufwertChance = Chance auf die Aufwertung (0,05 = 5 %, Wert Vorschlag Claude, BALANCING-PRUEFEN offen). Silber ist die beste, keine Aufwertung.
export const TRUHEN = [
  { id: 'holz', preisSegen: 10, karten: 5, spendenChance: 0.3, spendenMinuten: 10, aufwertZu: 'eisen', aufwertChance: 0.05 },
  // Eisentruhe (ab 0.8.0-3): Wunsch Lukas „bessere Truhe mit geringer Chance auf Selten“,
  // Werte Entscheidung Lukas, 28.11.2026 (Vorschlag Claude).
  { id: 'eisen', preisSegen: 30, karten: 10, spendenChance: 0.5, spendenMinuten: 20, selteneChance: 0.05, aufwertZu: 'bronze', aufwertChance: 0.05 },
  // Bronzetruhe (ab 0.20.0, Entscheidung Lukas): übernimmt genau den Inhalt der bisherigen Silbertruhe (ab 0.15.0,
  // Wunsch Lukas „neue Truhe für sehr seltene Karten, Chance auf Selten höher als die Eisentruhe“).
  //  sehrSelteneChance = Chance je Karte auf eine sehr seltene Karte (Abraham, Ester). Werte Vorschlag Claude, bestätigt Lukas 29.11.2026.
  { id: 'bronze', preisSegen: 80, karten: 12, spendenChance: 0.5, spendenMinuten: 30, selteneChance: 0.12, sehrSelteneChance: 0.03, aufwertZu: 'silber', aufwertChance: 0.05 },
  // Silbertruhe (ab 0.20.0 neu, Entscheidung Lukas): 100 Segen, 15 Karten, je Karte 20 % Selten, 7 % Sehr Selten, 2 % Ultra Selten.
  //  ultraSelteneChance = Chance je Karte auf eine ultra seltene Karte (Elia) – nur hier und beim Prestige.
  //  Spenden: Chance wie bisher, 40 statt 30 Minuten (Vorschlag Claude). Die id bleibt „silber“ (Truhen-ids stehen nicht im Spielstand).
  //  epischeChance (ab 0.32.0, Wunsch Lukas) = Chance je Karte auf eine epische Karte (zufällig unter allen epischen) – NUR hier.
  //  epischGarantieJede (ab 0.32.0, Wunsch Lukas) = in jeder 10. gekauften Silbertruhe ist sicher 1 epische Karte (statt einer der Karten).
  { id: 'silber', preisSegen: 100, karten: 15, spendenChance: 0.5, spendenMinuten: 40, selteneChance: 0.2, sehrSelteneChance: 0.07, ultraSelteneChance: 0.02,
    epischeChance: 0.0005, epischGarantieJede: 10 },
  // Goldtruhe (ab 0.53.0, Wunsch Lukas): Preis 100 Segen UND 1 epische Karte nach Wahl (preisEpisch; nur übrige Karten, die
  // noch nicht fürs Level verbraucht sind – Annahme Claude). Inhalt wie die Silbertruhe, dazu:
  // ab 0.53.1 (Wunsch Lukas): Selten/Sehr selten/Ultra selten höher als Silber (Werte Vorschlag Claude, von Lukas bestätigt),
  // Episch wie Silber, aber ohne Episch-Garantie (Lukas).
  //  legendaerChance = Chance JE TRUHE (nicht je Karte, Annahme Claude), dass eine der Karten legendär ist (Wunsch Lukas 5 %).
  //  legendaerGarantieJede = in jeder 10. gekauften Goldtruhe ist sicher 1 legendäre Karte (Wunsch Lukas), eigener Zähler.
  // Nicht im Kartenshop (Wunsch Lukas). Silber wird nicht zu Gold aufgewertet (Gold kostet eine epische Karte).
  { id: 'gold', preisSegen: 100, preisEpisch: 1, karten: 15, spendenChance: 0.5, spendenMinuten: 40, selteneChance: 0.3, sehrSelteneChance: 0.12, ultraSelteneChance: 0.04,
    epischeChance: 0.0005, legendaerChance: 0.05, legendaerGarantieJede: 10 },
];
