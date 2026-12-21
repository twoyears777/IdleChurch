// INHALT: Werte des Minispiels „Himmelfahrt“ (ab 1.15.0, Wunsch Lukas 21.12.2026). Logik: js/logik/himmelfahrt.js.
// Man steuert Jesus auf drei Spuren nach oben und weicht aus. Punktestand = Höhe in Metern. Keine Belohnungen.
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
  // Was entgegenkommt – nur Aussehen, alle gleich groß. „ab“ = Höhe in Metern.
  arten: [
    { id: 'taube', ab: 0 },
    { id: 'ballon', ab: 0 },
    { id: 'drohne', ab: 300 },
    { id: 'flugzeug', ab: 800 },
    { id: 'satellit', ab: 2000 },
  ],
  // Hintergrund wechselt mit der Höhe (nur Aussehen)
  zonen: [
    { id: 'himmel', ab: 0 },
    { id: 'hoch', ab: 800 },
    { id: 'all', ab: 2000 },
  ],
  ranglisteAnzahl: 20,   // Online-Rangliste: so viele Plätze + eigener
};
