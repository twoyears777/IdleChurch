// INHALT: Werte des Minispiels „Himmelfahrt“ (ab 1.15.0, Wunsch Lukas 21.12.2026). Logik: js/logik/himmelfahrt.js.
// Man steuert Jesus auf drei Spuren nach oben und weicht aus. Punktestand = Höhe in Metern. Belohnung nur einmalig über die Rangliste (belohnung).
// Alle Zahlen Vorschlag Claude (noch nicht von Lukas gespielt) – Prüfen: docs/BALANCING-PRUEFEN.md.
// Maße des Spielfelds: 1 = ganze Feldhöhe, y = 0 oben, y = 1 unten.
export const HIMMELFAHRT = {
  spuren: 3,
  leben: 3,              // Treffer bis zum Ende der Runde
  meterProFeld: 20,      // eine Feldhöhe Flug = 20 m
  tempoStart: 0.55,      // Feldhöhen pro Sekunde am Anfang
  tempoMax: 1.3,         // schneller wird es nie
  tempoProMeter: 0.0003, // Zuwachs je Meter → Höchsttempo bei 2500 m
  abstandStart: 0.6,     // Feldhöhen zwischen zwei Wellen am Anfang
  abstandMin: 0.4,
  abstandProMeter: 0.0001, // Abstand schrumpft je Meter → kleinster Abstand bei 2000 m
  doppelAb: 150,         // ab dieser Höhe können zwei Spuren gleichzeitig belegt sein (eine bleibt immer frei)
  doppelAnteilStart: 0.25,
  doppelAnteilMax: 0.6,
  doppelAnteilProMeter: 0.0002,
  figurY: 0.8,           // Höhe der Figur im Feld
  trefferHalb: 0.07,     // Treffer, wenn ein Hindernis so nah an der Figur ist (gleiche Spur)
  schonSek: 1.2,         // nach einem Treffer: so lange kein weiterer Treffer
  bremsFaktor: 0.6,      // und so viel langsamer
  schrittMaxSek: 0.05,   // größter Rechenschritt (damit nichts durch die Figur springt)
  pauseMaxSek: 0.25,     // längere Pausen (App im Hintergrund) zählen nur so viel
  startY: -0.1,          // hier erscheinen Hindernisse
  endeY: 1.15,           // hier verschwinden sie
  // Was entgegenkommt (Wunsch Lukas 21.12.2026: Dinge, die in der Bibel fliegen oder fallen) – nur Aussehen, alle gleich groß.
  // „ab“/„bis“ = Höhe in Metern (bis fehlt = nach oben offen).
  arten: [
    { id: 'wachtel', ab: 0, bis: 800 },       // 2. Mose 16
    { id: 'manna', ab: 0, bis: 800 },         // 2. Mose 16
    { id: 'rabe', ab: 0, bis: 2000 },         // Elia, 1. Könige 17
    { id: 'heuschrecken', ab: 150, bis: 800 }, // 2. Mose 10
    { id: 'stein', ab: 300, bis: 800 },       // Davids Schleuderstein, 1. Samuel 17
    { id: 'tuch', ab: 800, bis: 2000 },       // Tuch mit den Tieren, Apg 10
    { id: 'schriftrolle', ab: 800, bis: 2000 }, // fliegende Schriftrolle, Sacharja 5
    { id: 'feuerwagen', ab: 800 },            // Elia, 2. Könige 2
    { id: 'stern', ab: 2000 },                // Stern von Bethlehem, Matthäus 2
    { id: 'rad', ab: 2000 },                  // Hesekiels Räder, Hesekiel 1
  ],
  // Himmelsleiter (1. Mose 28): langes Hindernis in einer Spur, Engel steigen auf und ab. Kommt immer allein;
  // solange sie vorbeizieht, kommt keine weitere Welle.
  leiter: { id: 'leiter', ab: 800, bis: 2000, anteil: 0.15, halb: 0.3 }, // halb = halbe Länge in Feldhöhen
  // Zum Einsammeln (nicht ausweichen): liegt manchmal in einer freien Spur einer Welle.
  // Taube (Taufe Jesu): ein Treffer zurück (nie mehr als am Anfang). Feuerzunge (Pfingsten): Bonus-Meter.
  sammeln: { ab: 100, anteil: 0.12, taube: { id: 'taube', leben: 1 }, feuer: { id: 'feuer', bonusMeter: 50 } },
  // Hintergrund wechselt mit der Höhe (nur Aussehen)
  zonen: [
    { id: 'himmel', ab: 0 },
    { id: 'hoch', ab: 800 },
    { id: 'all', ab: 2000 },
  ],
  ranglisteAnzahl: 20,   // Online-Rangliste: so viele Plätze + eigener
  // ab 1.16.0 (Wunsch Lukas 21.12.2026): einmalige Segen-Preise für die Rangliste. Platz 1–3 von Lukas, 4–10 Vorschlag Claude
  // (Go Lukas). Ausgezahlt wird auf dem Server als Geschenk-Meldung (werkzeuge/sql/supabase-1.16.0-himmelfahrt-preise.sql,
  // dort stehen dieselben Zahlen); hier nur für den Hinweis im Fenster, der bis „bis“ zu sehen ist.
  belohnung: {
    bis: '2026-12-31T18:00:00+01:00',
    plaetze: [
      { von: 1, bis: 1, segen: 867 },
      { von: 2, bis: 2, segen: 667 },
      { von: 3, bis: 3, segen: 567 },
      { von: 4, bis: 5, segen: 467 },
      { von: 6, bis: 10, segen: 367 },
    ],
  },
};
