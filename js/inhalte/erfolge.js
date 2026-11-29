// INHALT: Erfolge (Achievements). Nur Werte, keine Logik.
// Jeder Erfolg hat mehrere Stufen; jede erreichte Stufe kann man einmal einsammeln und bekommt Segen.
// Zählt dauerhaft, auch über Prestige. Namen und Beschreibungen stehen in texte.js → erfolge.
// Stufen-Zahlen: Vorschlag Claude, von Lukas freigegeben (28.11.2026, „länger strecken“).
// Kommen neue Charaktere, Ministries oder Level dazu, einfach hinten weitere Stufen anhängen.

export const ERFOLGE = {
  // Segen für Stufe 1, 2, 3 … eines Erfolgs. Gibt es mehr Stufen als Einträge, gilt der letzte Wert.
  belohnungen: [1, 1, 2, 2, 3, 3, 5, 5, 8, 8, 10, 12, 15, 20, 25],

  liste: [
    // Jeder erreichte Bonus (Stufe 10, 25, 50 … eines Ministry) zählt 1
    { id: 'boni', zaehlt: 'boni',
      stufen: [10, 25, 50, 100, 200, 350, 500, 750, 1000, 1500, 2500, 4000, 6000, 10000, 25000] },
    // Jedes Level-Up einer Charakter-Karte zählt 1 (72 = alle 8 Jünger auf Level 10)
    { id: 'charakter', zaehlt: 'charakterLevel',
      stufen: [1, 2, 3, 5, 8, 12, 16, 20, 25, 30, 40, 50, 60, 72] },
    // Jedes Level-Up einer Ministry-Karte zählt 1 (64 = alle 8 Ministry-Karten auf Level 9)
    { id: 'ministry', zaehlt: 'ministryLevel',
      stufen: [1, 2, 3, 5, 8, 12, 16, 20, 25, 32, 40, 50, 64] },
    // Ab 0.18.0 (Wunsch Lukas): jede verschiedene Karte im Besitz zählt 1 (Ministry- und Charakter-Karten).
    // Erste Stufe 25 (Lukas); weitere Stufen Vorschlag Claude – sind mit den heutigen 28 Karten noch nicht erreichbar.
    { id: 'karten', zaehlt: 'karten',
      stufen: [25, 50, 75, 100] },
  ],

  // Gesamt-Erfolg „Sammler-Rang“: jede erreichte Stufe der Erfolge oben zählt 1 Punkt
  gesamt: { id: 'rang', zaehlt: 'rang', stufen: [3, 6, 10, 15, 20, 25, 30, 35, 42, 46] },
};
