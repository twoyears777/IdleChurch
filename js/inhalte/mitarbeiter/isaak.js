// INHALT: Charakter Isaak – epische Karte (ab 0.57.0, Wunsch Lukas, Idee Claude 07.12.2026, 1. Mose 26).
// Isaak gehört zu keinem Ministry und steht auf dem Marktplatz am Brunnen. Fähigkeit „Die Brunnen“: Alle x Minuten ist
// ein neuer Brunnen gegraben (über Isaaks Kopf antippen). Jeder Brunnen gibt für diesen Durchlauf +prozent % Spenden
// für alle Ministries, höchstens `max` Brunnen. Der Brunnen Nr. `rehobot` („Gott hat uns Raum gemacht“) zählt doppelt.
// Beim Prestige sind die Brunnen weg (lauf.brunnen). Logik: js/logik/isaak.js.
// Karten gibt es wie bei allen epischen Karten.
// Name hier einfach ändern (die id bleibt, sonst geht der Spielstand verloren). Aussehen in design/aussehen.js.
export default {
  id: 'isaak',
  name: 'Isaak',
  seltenheit: 'episch',
  ministry: null,
  rehobot: 3, // dieser Brunnen zählt doppelt
  // pro Level (Eintrag 1 = Lv. 1): alle `minuten` ein Brunnen, höchstens `max` pro Durchlauf, je +`prozent` % Spenden.
  // Vorschlag Claude (07.12.2026): Lv. 1 alle 2 h, max. 3, je +10 %; pro Stufe +1 Brunnen und +2 %; die Zeit wird kürzer,
  // damit in einem Durchlauf (ca. 4 h) auch auf hohen Stufen mehrere Brunnen fertig werden.
  // ab 1.2.0 (Wunsch Lukas 14.12.2026: „max 5 Brunnen statt drei“): alle Stufen +2 Brunnen (+2 auf jeder Stufe = Vorschlag Claude, damit höhere Stufen nicht weniger haben)
  zeitBrunnen: [
    { minuten: 120, max: 5, prozent: 10 },
    { minuten: 110, max: 6, prozent: 12 },
    { minuten: 100, max: 7, prozent: 14 },
    { minuten: 95, max: 8, prozent: 16 },
    { minuten: 85, max: 9, prozent: 18 },
    { minuten: 75, max: 10, prozent: 20 },
    { minuten: 70, max: 11, prozent: 22 },
    { minuten: 60, max: 12, prozent: 24 },
    { minuten: 50, max: 13, prozent: 26 },
    { minuten: 45, max: 14, prozent: 28 },
    // Lv. 11–30 (ab 0.86.0, Wunsch Lukas; Vorschlag Claude): halbe Steigerung – alle 4 Level 1 min kürzer, alle 2 Level +1 Brunnen, je Level +1 %
    { minuten: 45, max: 14, prozent: 29 },
    { minuten: 45, max: 15, prozent: 30 },
    { minuten: 45, max: 15, prozent: 31 },
    { minuten: 44, max: 16, prozent: 32 },
    { minuten: 44, max: 16, prozent: 33 },
    { minuten: 44, max: 17, prozent: 34 },
    { minuten: 44, max: 17, prozent: 35 },
    { minuten: 43, max: 18, prozent: 36 },
    { minuten: 43, max: 18, prozent: 37 },
    { minuten: 43, max: 19, prozent: 38 },
    { minuten: 43, max: 19, prozent: 39 },
    { minuten: 42, max: 20, prozent: 40 },
    { minuten: 42, max: 20, prozent: 41 },
    { minuten: 42, max: 21, prozent: 42 },
    { minuten: 42, max: 21, prozent: 43 },
    { minuten: 41, max: 22, prozent: 44 },
    { minuten: 41, max: 22, prozent: 45 },
    { minuten: 41, max: 23, prozent: 46 },
    { minuten: 41, max: 23, prozent: 47 },
    { minuten: 40, max: 24, prozent: 48 },
  ],
};
