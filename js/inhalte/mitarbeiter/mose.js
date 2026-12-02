// INHALT: Charakter Mose – epische Karte (ab 0.32.0, Wunsch Lukas).
// Mose gehört zu keinem Ministry und steht in der Spielwelt am Dorfrand neben dem brennenden Dornbusch (design/dorfrand.js).
// Fähigkeit „Versorgung in der Wüste“ (Wunsch Lukas): Jeden Morgen ab 4 Uhr liegt Manna bei Mose, bis 12 Uhr kann man es
// einsammeln, dann verfällt es (Gerätezeit, einmal pro Kalendertag). Manna = Geschenkpakete aus Segen, Spenden und/oder
// Karten, darf wechseln. Steigerung pro Level (Wunsch Lukas): „Einfach ein bisschen mehr Manna“. Logik: js/logik/mose.js.
// Karten gibt es nur selten: Silbertruhe (Chance + Garantie jede 10.) und Karten-Shop.
// Name hier einfach ändern (die id bleibt, sonst geht der Spielstand verloren). Aussehen in design/aussehen.js.
export default {
  id: 'mose',
  name: 'Mose',
  seltenheit: 'episch',
  ministry: null,
  manna: {
    // Zeitfenster (Wunsch Lukas): ab 4 Uhr bis 12 Uhr (12:00 ist schon zu spät)
    abStunde: 4,
    bisStunde: 12,
    // Pakete (Vorschlag Claude, maßvoll – täglicher Grund reinzuschauen, aber schwächer als eine Silbertruhe pro Tag):
    // Lv. 1 je Paket zufällig zwischen den beiden Zahlen. gewichte = wie oft welches Paket gewählt wird.
    segen: [15, 25],
    spendenMinuten: [30, 60], // Minuten des aktuellen Einkommens aller gebauten Ministries (wie spendenMinuten der Truhen)
    karten: [3, 5],
    selteneChance: 0.05, // Chance je Karte auf eine seltene Karte (wie die Eisentruhe)
    gewichte: { segen: 1, spenden: 1, karten: 1 },
    // Chance auf ein zweites, anderes Paket dazu (Vorschlag Claude)
    kombiChance: 0.25,
    // je Level über 1 alle Mengen +12 % (Vorschlag Claude; Lv. 10 ≈ ×2,0)
    steigerungProLevel: 0.12,
  },
};
