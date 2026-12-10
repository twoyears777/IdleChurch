// INHALT: Charakter Jakob – epische Karte (ab 0.57.0, Wunsch Lukas, Idee Claude 07.12.2026, 1. Mose 29).
// Jakob gehört zu keinem Ministry und steht auf dem Marktplatz. Fähigkeit „Sieben Jahre für Rahel“: Jakob dient x Stunden,
// dann wartet die Belohnung über seinem Kopf. Der 1. Dienst bringt „Lea“ (kleiner als gedacht), der 2. „Rahel“ (groß),
// danach von vorn (dauerhaft.jakobRahel = als Nächstes kommt Rahel). Logik: js/logik/jakob.js.
// Karten gibt es wie bei allen epischen Karten.
// Name hier einfach ändern (die id bleibt, sonst geht der Spielstand verloren). Aussehen in design/aussehen.js.
export default {
  id: 'jakob',
  name: 'Jakob',
  seltenheit: 'episch',
  ministry: null,
  // Dauer eines Dienstes pro Level: 7 h, pro Stufe 20 min weniger (Vorschlag Claude, 07.12.2026)
  zeitDienst: [
    { minuten: 420 }, { minuten: 400 }, { minuten: 380 }, { minuten: 360 }, { minuten: 340 },
    { minuten: 320 }, { minuten: 300 }, { minuten: 280 }, { minuten: 260 }, { minuten: 240 },
    // Lv. 11–30 (ab 0.86.0, Wunsch Lukas; Vorschlag Claude): halbe Steigerung, je Level 5 min weniger (Lv. 30: 2 h 20 min)
    { minuten: 235 }, { minuten: 230 }, { minuten: 225 }, { minuten: 220 }, { minuten: 215 },
    { minuten: 210 }, { minuten: 205 }, { minuten: 200 }, { minuten: 195 }, { minuten: 190 },
    { minuten: 185 }, { minuten: 180 }, { minuten: 175 }, { minuten: 170 }, { minuten: 165 },
    { minuten: 160 }, { minuten: 155 }, { minuten: 150 }, { minuten: 145 }, { minuten: 140 },
  ],
  // Belohnungen (Vorschlag Claude): Segen +segenProLevel je Stufe über 1 (gerundet), Karten fest.
  dienst: {
    lea: { segen: 5, karten: 3 },                                  // gewöhnliche Karten (wie Truhen)
    rahel: { segen: 20, selteneKarten: 1, epischChance: 0.02 },    // 1 seltene Karte, 2 % Chance auf eine epische
    segenProLevel: 0.15,
  },
};
