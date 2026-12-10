// INHALT: Erfolge (Achievements). Nur Werte, keine Logik.
// Jeder Erfolg hat mehrere Stufen; jede erreichte Stufe kann man einmal einsammeln und bekommt Segen.
// Zählt dauerhaft, auch über Prestige. Namen und Beschreibungen stehen in texte.js → erfolge.
// Stufen-Zahlen: Vorschlag Claude, von Lukas freigegeben (28.11.2026, „länger strecken“).
// Kommen neue Charaktere, Ministries oder Level dazu, einfach hinten weitere Stufen anhängen.
// Ab 0.33.0 (Wunsch Lukas: „auf Monate angelegt“): alle Erfolge hinten verlängert, neue Erfolge Prestige, Quests,
// Events in den Top 10 und Vogelarten. Vorhandene Stufen bleiben unverändert (schon eingesammelte bleiben eingesammelt).
// Grobe Zeiten aus der Simulation (npm run sim:prestige, Viel-Spieler; Wenig-Spieler etwa 3× so lange): Boni ≈ 17/Tag,
// Quests ≈ 12/Tag, Prestige ≈ 1/Tag, Ministry-Level-ups ≈ 2–3/Tag (wird langsamer), Charakter-Level-ups langsam.
// Neue Stufen-Zahlen und Karten: Vorschlag Claude (offen in docs/BALANCING-PRUEFEN.md).
//
// karten (ab 0.33.0): einzelne, weit entfernte Stufen geben zusätzlich zum Segen eine zufällige Karte der Seltenheit
//   { stufe: <Nr. der Stufe, 1 = erste>, seltenheit: 'sehrSelten' | 'ultraSelten' | 'episch' }
//   Gezogen wird wie in Truhen (nicht auf dem höchsten Level). Ist keine solche Karte mehr sinnvoll, gibt es
//   stattdessen karteErsatzSegen.

export const ERFOLGE = {
  // ab 0.78.0: Vogel-Stufen bis 0.77.0 – nur für die einmalige Umrechnung alter Spielstände (speicher.js → ergaenzen)
  voegelStufenBis077: [1, 3, 6, 9, 12, 17, 22, 26, 30, 36, 42],
  // Segen für Stufe 1, 2, 3 … eines Erfolgs. Gibt es mehr Stufen als Einträge, gilt der letzte Wert.
  belohnungen: [1, 1, 2, 2, 3, 3, 5, 5, 8, 8, 10, 12, 15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 80, 90, 100], // ab 0.33.0: Stufe 16–25

  // ab 0.33.0: Segen statt der Karte, wenn alle Karten der Seltenheit schon auf dem höchsten Level sind
  karteErsatzSegen: { sehrSelten: 40, ultraSelten: 80, episch: 200 },

  // ab 0.33.0: bis zu diesem Ranglisten-Platz zählt ein Event für den Erfolg „Events in den Top 10“
  eventTopPlatz: 10,

  liste: [
    // Jeder erreichte Bonus (Stufe 10, 25, 50 … eines Ministry) zählt 1
    { id: 'boni', zaehlt: 'boni',
      // ab 0.33.0: + 40000, 60000 (schon 25000 dauert in der Simulation Jahre, daher nur zwei weitere Stufen)
      stufen: [10, 25, 50, 100, 200, 350, 500, 750, 1000, 1500, 2500, 4000, 6000, 10000, 25000, 40000, 60000],
      karten: [{ stufe: 16, seltenheit: 'sehrSelten' }, { stufe: 17, seltenheit: 'ultraSelten' }] },
    // Jedes Level-Up einer Charakter-Karte zählt 1 (72 = alle 8 Jünger auf Level 10)
    // ab 0.33.0: bis 270 (= alle 30 Charaktere auf Level 10)
    { id: 'charakter', zaehlt: 'charakterLevel',
      stufen: [1, 2, 3, 5, 8, 12, 16, 20, 25, 30, 40, 50, 60, 72, 80, 90, 100, 115, 130, 150, 170, 190, 215, 240, 270],
      karten: [{ stufe: 17, seltenheit: 'sehrSelten' }, { stufe: 21, seltenheit: 'ultraSelten' }] },
    // Jedes Level-Up einer Ministry-Karte zählt 1 (64 = alle 8 Ministry-Karten auf Level 9)
    // ab 0.33.0: bis 377 (= alle 13 Ministry-Karten auf Level 30); Episch erst ganz oben
    { id: 'ministry', zaehlt: 'ministryLevel',
      stufen: [1, 2, 3, 5, 8, 12, 16, 20, 25, 32, 40, 50, 64, 80, 100, 125, 150, 175, 200, 230, 260, 290, 320, 350, 377],
      karten: [{ stufe: 17, seltenheit: 'sehrSelten' }, { stufe: 21, seltenheit: 'ultraSelten' }, { stufe: 25, seltenheit: 'episch' }] },
    // Ab 0.18.0 (Wunsch Lukas): jede verschiedene Karte im Besitz zählt 1 (Ministry- und Charakter-Karten).
    // Erste Stufe 25 (Lukas); weitere Stufen Vorschlag Claude – sind mit den heutigen 28 Karten noch nicht erreichbar.
    { id: 'karten', zaehlt: 'karten',
      stufen: [25, 50, 75, 100] },
    // ab 0.33.0 (Wunsch Lukas): jedes Prestige zählt 1, startet auf der heutigen Prestige-Stufe (dauerhaft.prestige)
    { id: 'prestige', zaehlt: 'prestige',
      stufen: [1, 3, 5, 10, 15, 20, 30, 40, 50, 65, 80, 100, 125, 150, 175, 200, 250, 300],
      karten: [{ stufe: 9, seltenheit: 'sehrSelten' }, { stufe: 14, seltenheit: 'ultraSelten' }, { stufe: 18, seltenheit: 'episch' }] },
    // ab 0.33.0 (Wunsch Lukas): jede geöffnete Quest-Truhe zählt 1, startet bei 0 (Event-Quests zählen nicht)
    { id: 'quests', zaehlt: 'quests',
      stufen: [5, 10, 25, 50, 100, 200, 350, 500, 750, 1000, 1500, 2000, 2500, 3000, 4000],
      karten: [{ stufe: 8, seltenheit: 'sehrSelten' }, { stufe: 11, seltenheit: 'ultraSelten' }, { stufe: 15, seltenheit: 'ultraSelten' }] },
    // ab 0.33.0 (Wunsch Lukas): jedes Event, dessen Rangliste-Belohnung man auf Platz 1–10 abholt, zählt 1 (startet bei 0)
    { id: 'eventTop10', zaehlt: 'eventTop10',
      stufen: [1, 2, 3, 5, 8, 12, 16, 20, 25, 30],
      karten: [{ stufe: 4, seltenheit: 'sehrSelten' }, { stufe: 7, seltenheit: 'ultraSelten' }, { stufe: 10, seltenheit: 'episch' }] },
    // ab 0.33.0 (Vogel-Update): jede entdeckte Vogelart zählt 1 (dauerhaft.voegel, 12 Arten)
    // ab 0.54.0 (Wunsch Lukas): 5 bunte Arten dazu → eine weitere Stufe (17); Karte der neuen Stufe Vorschlag Claude
    { id: 'voegel', zaehlt: 'voegel',
    // ab 0.63.0 (Wunsch Lukas: 13 weitere Arten + 6 Event-Vögel, zählen voll) → 4 weitere Stufen bis 36;
    // Karten der neuen Stufen Vorschlag Claude (BALANCING-PRUEFEN)
    // ab 0.72.0 (Wunsch Lukas: 6 Party-Gäste der 48h-Event-Maps) → Stufe 42 (Vorschlag Claude, BALANCING-PRUEFEN)
    // ab 0.78.0 (Wunsch Lukas 10.12.2026: „zu krass für dieses bisschen Sammeln“): Stufen halbiert (11 → 7, 54 = mit den
    // Nacht- und Dämmerungsvögeln), Karten raus bis auf eine ultraSeltene auf der letzten Stufe („damit die, die das jetzt
    // grinden, doch noch einen Erfolg haben“). Eingesammelte Stufen alter Spielstände rechnet speicher.js einmalig um.
      stufen: [1, 6, 12, 22, 30, 42, 54],
      // ab 0.78.0 (Wunsch Lukas: Segen der neuen Stufen „deutlich“ höher, Stufe 7 = 25): eigene Segen-Tabelle statt
      // ERFOLGE.belohnungen (Werte Vorschlag Claude, BALANCING-PRUEFEN)
      belohnungen: [1, 3, 5, 8, 12, 18, 25],
      karten: [{ stufe: 7, seltenheit: 'ultraSelten' }] },
  ],

  // Gesamt-Erfolg „Sammler-Rang“: jede erreichte Stufe der Erfolge oben zählt 1 Punkt.
  // Letzte Stufe = Summe aller Stufen oben (Test). ab 0.33.0: bis 119, ab 0.54.0: bis 120, ab 0.63.0: bis 124; Karten auf erreichbaren Stufen
  // (die letzten Stufen brauchen Karten/Charaktere, die es noch nicht gibt).
  gesamt: { id: 'rang', zaehlt: 'rang', stufen: [3, 6, 10, 15, 20, 25, 30, 35, 42, 46, 55, 65, 75, 85, 95, 105, 112, 120, 121], // 125 ab 0.72.0, ab 0.78.0 121 (Vogel-Erfolg 11 → 7 Stufen)
    karten: [{ stufe: 13, seltenheit: 'sehrSelten' }, { stufe: 15, seltenheit: 'ultraSelten' }, { stufe: 16, seltenheit: 'episch' }] },
};
