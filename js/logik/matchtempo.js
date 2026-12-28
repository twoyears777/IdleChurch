// LOGIK: Tempo-Wächter fürs Match-Spiel (ab 1.28.0, Wunsch Lukas 28.12.2026: „es muss auch auf schlechteren samsung handys usw laufen“).
// Misst, wie lange die Bilder brauchen. Ruckelt es, wird gröber gezeichnet (Stufe 1, 2 …). Bringt eine Stufe nichts, liegt es nicht am Zeichnen
// (z. B. Stromsparmodus: das iPhone macht dann von sich aus nur 30 Bilder): dann eine Stufe zurück und Ruhe. Werte: MATCH_BILD.tempo (design/match.js).
export const mitte = (zeiten) => { const a = [...zeiten].sort((x, y) => x - y); return a.length ? a[a.length >> 1] : 0; };

// Schnitt ohne die längsten 10 % (einzelne Hänger). Der mittlere Wert allein taugt zum Vergleichen nicht: Bei 60 Hz springt er nur zwischen 17, 33 und 50 ms
export const schnitt = (zeiten) => { const a = [...zeiten].sort((x, y) => x - y).slice(0, Math.ceil(zeiten.length * 0.9)); return a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0; };

export function tempoWaechter({ langsamMs, bilder, besserAb, stufen }) {
  let stufe = 0, zeiten = [], vorher = 0, fertig = stufen < 2;
  return {
    // ms = Zeit seit dem letzten Bild → neue Stufe, wenn sich etwas ändert, sonst null. Lange Pausen (App im Hintergrund) zählen nicht
    bild(ms) {
      if (fertig || !(ms > 0) || ms > 250) return null;
      zeiten.push(ms); if (zeiten.length < bilder) return null;
      const m = schnitt(zeiten); zeiten = [];
      if (vorher && m > vorher * besserAb) { fertig = true; return --stufe; }
      if (m <= langsamMs) { vorher = 0; return null; }
      if (stufe + 1 >= stufen) { fertig = true; return null; }
      vorher = m; return ++stufe;
    },
  };
}
