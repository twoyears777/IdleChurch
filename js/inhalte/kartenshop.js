// INHALT: Karten-Shop im Shop (ab 0.25.0, Wunsch Lukas). Nur Werte, keine Logik.
// Immer `felder` Felder mit verschiedenen Karten ab Selten (Charaktere und Ministries). Ein Kauf = genau 1 Karte.
// Alle `abstandStunden` Stunden zu festen Uhrzeiten (Gerätezeit, ab 0 Uhr: 0, 4, 8, 12, 16, 20 Uhr) kommt ein neues Angebot.
// Texte in texte.js → kartenshop, Farben in design/aussehen.js → SHOP_AUSSEHEN.karten.
//  chance     = Wahrscheinlichkeit je Feld für diese Seltenheit (Summe 1) – Vorschlag Claude
//  preisSegen = Preis je Karte – Lukas (fest)
//  min/max    = so viele Karten kann man von diesem Feld kaufen (zufällig) – Vorschlag Claude
export const KARTENSHOP = {
  felder: 3,
  abstandStunden: 4,
  // Reroll (ab 0.33.0, Wunsch Lukas: „Mit Einsatz von Segen soll man die drei Karten im Shop rerollen können“):
  // würfelt alle 3 Felder neu. Preis = startSegen × faktor^(Rerolls heute): 25 / 50 / 100 / 200 …, um 0 Uhr (Gerätezeit) wieder 25.
  // Vorschlag Claude, Go Lukas 02.12.2026. Ändert nicht den Zeitpunkt des nächsten regulären Angebots.
  reroll: { startSegen: 25, faktor: 2 },
  //  nurGewuerfelt = diese Seltenheit kommt nur, wenn sie direkt gewürfelt wurde (nicht als Ersatz für eine leere Seltenheit)
  stufen: {
    // Episch (ab 0.32.0, Wunsch Lukas „immer mal möglich“, Preis 5000 Segen fest): Chance 1 % je Feld, 1 Stück – Vorschlag Claude.
    // Steht vorn, damit die übrigen Grenzen gleich bleiben; die 1 % kommen von Selten (vorher 0,75).
    episch: { chance: 0.01, preisSegen: 5000, min: 1, max: 1, nurGewuerfelt: true },
    selten: { chance: 0.74, preisSegen: 30, min: 3, max: 5 },
    sehrSelten: { chance: 0.2, preisSegen: 150, min: 1, max: 3 },
    ultraSelten: { chance: 0.05, preisSegen: 300, min: 1, max: 2 },
  },
};
