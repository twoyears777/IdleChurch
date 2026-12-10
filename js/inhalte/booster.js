// INHALT: Booster-Packs (ab 0.75.0, Wunsch Lukas „Danke, dass du IdleChurch spielst“ – Boosterpacks testen).
// Ein Pack kommt per Meldung vom Server (Spalte booster = id von hier). Nur Werte, keine Logik.
// Namen/Texte in js/inhalte/texte/shop.js → booster, Bild in design/assets.js → booster.
//  karten             = so viele Karten sind drin (Wunsch Lukas: 5)
//  selteneChance      = Chance je Karte auf Selten (wie bei den Truhen, gleicher Wurf)
//  sehrSelteneChance  = Chance je Karte auf Sehr selten
//  ultraSelteneChance = Chance je Karte auf Ultra selten
//  epischeChance      = Chance je Karte auf Episch (Wunsch Lukas „sehr kleine Chance auf episch“, dann „etwas höher“:
//                       1 % je Karte ≈ 4,9 % pro Pack). Alle Werte Vorschlag Claude, 10.12.2026, BALANCING-PRUEFEN offen.
export const BOOSTER = [
  { id: 'danke', karten: 5, selteneChance: 0.1, sehrSelteneChance: 0.03, ultraSelteneChance: 0.01, epischeChance: 0.01 },
];
