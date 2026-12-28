// LOGIK: Tempo-Wächter fürs Match-Spiel (ab 1.28.0, Wunsch Lukas 28.12.2026: „es muss auch auf schlechteren samsung handys usw laufen“).
// Misst, wie lange die Bilder brauchen. Ruckelt es, wird gröber gezeichnet (Stufe 1, 2 …). Bringt keine Stufe etwas, liegt es nicht am Zeichnen
// (z. B. Stromsparmodus: das iPhone macht dann von sich aus nur 30 Bilder): dann zurück und Ruhe. Werte: MATCH_BILD.tempo (design/match.js).
// ab 1.29.0: Lief eine ganze Runde glatt, probiert er bei der nächsten eine Stufe schärfer. Vorher blieb ein Handy nach einem kurzen Durchhänger für immer grob.
export const mitte = (zeiten) => { const a = [...zeiten].sort((x, y) => x - y); return a.length ? a[a.length >> 1] : 0; };

// Schnitt ohne die längsten 10 % (einzelne Hänger). Der mittlere Wert allein taugt zum Vergleichen nicht: Bei 60 Hz springt er nur zwischen 17, 33 und 50 ms
export const schnitt = (zeiten) => { const a = [...zeiten].sort((x, y) => x - y).slice(0, Math.ceil(zeiten.length * 0.9)); return a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0; };

// start = Stufe vom letzten Mal, sonst ruckelte ein schwaches Handy nach jedem Öffnen erst einmal
export function tempoWaechter({ langsamMs, glattMs, bilder, wenigstens, spaetestensMs, besserAb, stufen, versuche }, start = 0) {
  let stufe = Number.isInteger(start) && start > 0 ? Math.min(start, stufen - 1) : 0, zeiten = [], summe = 0, glatt = 0, schaerfer = 0, aufgegeben = 0, ruhe = stufen < 2;
  let von = -1, vorher = 0; // von dieser Stufe aus wird gerade gröber gestellt, dort dauerte ein Bild so lange
  return {
    get stufe() { return von >= 0 ? von : stufe; },
    // ms = Zeit seit dem letzten Bild → neue Stufe, wenn sich etwas ändert, sonst null. Lange Pausen (App im Hintergrund) zählen nicht
    bild(ms) {
      if (ruhe || !(ms > 0) || ms > 250) return null;
      zeiten.push(ms); summe += ms; if (zeiten.length < bilder && (zeiten.length < wenigstens || summe < spaetestensMs)) return null;
      const m = schnitt(zeiten); zeiten = []; summe = 0;
      if (von >= 0) {
        if (m > vorher * besserAb) { // hat nichts gebracht: noch gröber, und wenn auch das nichts bringt, zurück
          if (stufe + 1 < stufen) return ++stufe;
          stufe = von; von = -1; ruhe = true; aufgegeben++; return stufe;
        }
        von = -1;
      }
      glatt = m <= glattMs ? glatt + 1 : -1e6; // eine ruckelige Messung, und die Runde zählt nicht als glatt
      if (m <= langsamMs || stufe + 1 >= stufen) return null;
      von = stufe; vorher = m; return ++stufe;
    },
    // Neue Runde → schärfere Stufe zum Ausprobieren oder null. Nach dem Aufgeben noch ein Versuch (vielleicht war nur der Stromsparmodus an)
    neueRunde() {
      const gut = glatt >= 8; zeiten = []; summe = 0; glatt = 0; ruhe = stufen < 2 || aufgegeben > 1;
      if (von >= 0 || !stufe || !gut || schaerfer >= versuche) return null;
      schaerfer++; return --stufe;
    },
  };
}
