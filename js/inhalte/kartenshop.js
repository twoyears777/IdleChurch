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
  stufen: {
    selten: { chance: 0.75, preisSegen: 30, min: 3, max: 5 },
    sehrSelten: { chance: 0.2, preisSegen: 150, min: 1, max: 3 },
    ultraSelten: { chance: 0.05, preisSegen: 300, min: 1, max: 2 },
  },
};
