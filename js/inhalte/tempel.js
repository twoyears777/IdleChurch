// INHALT: Werte des Minispiels „Salomos Tempel“ (ab 1.44.0, Wunsch Lukas 02.01.2027, Idee von wendelin). Logik: js/logik/tempel.js.
// Fertig behauene Steine schweben herab (1. Könige 6,7), volle Reihen werden im Tempel verbaut. Ersetzt Himmelfahrt auf der Startseite.
// Alle Zahlen Vorschlag Claude – Prüfen: docs/BALANCING-PRUEFEN.md.
// Formen bewusst NICHT aus vier Steinen (eigene Formen, Wunsch Lukas): nur 1, 2, 3 und 5 Steine.
export const TEMPEL = {
  spalten: 8,
  reihen: 14,
  // # = Stein. gewicht = wie oft die Form kommt, ab = erst ab so vielen verbauten Reihen. art = Aussehen (design/tempel.js)
  formen: [
    { id: 'schlussstein', art: 'gold', gewicht: 1, ab: 0, bild: ['#'] },
    { id: 'quader', art: 'hell', gewicht: 3, ab: 0, bild: ['##'] },
    { id: 'balken', art: 'zeder', gewicht: 4, ab: 0, bild: ['###'] },
    { id: 'winkel', art: 'sand', gewicht: 4, ab: 0, bild: ['##', '#.'] },
    { id: 'block', art: 'hell', gewicht: 2, ab: 0, bild: ['###', '##.'] },
    { id: 'blockGespiegelt', art: 'hell', gewicht: 2, ab: 0, bild: ['###', '.##'] },
    { id: 'tor', art: 'rosa', gewicht: 2, ab: 4, bild: ['###', '#.#'] },
    { id: 'ecke', art: 'sand', gewicht: 2, ab: 8, bild: ['###', '#..', '#..'] },
    { id: 'saeule', art: 'kupfer', gewicht: 1, ab: 16, bild: ['###', '.#.', '.#.'] },
  ],
  // Tempo: Sekunden je Feld nach unten, mit jeder Stufe schneller
  fallStart: 0.85,
  fallMin: 0.09,
  fallFaktor: 0.86,      // je Stufe
  reihenProStufe: 6,
  ablageSek: 0.45,       // so lange lässt sich ein aufliegender Stein noch schieben
  ablageNeuMax: 8,       // Schieben/Drehen verlängert das höchstens so oft
  raeumSek: 0.3,         // volle Reihen leuchten kurz, dann sind sie weg
  schrittMaxSek: 0.05,
  // Punkte
  punkteStein: 1,        // je abgelegtem Stein einer Form
  punkteReihe: [0, 100, 250, 450], // Reihen auf einmal
  punkteTempel: 1000,    // einmal, wenn der Tempel fertig ist
  // Der Tempel wächst: nach je reihenProTeil verbauten Reihen kommt ein Teil dazu (Reihenfolge = Bau)
  reihenProTeil: 4,
  teile: ['fundament', 'mauer1', 'mauer2', 'mauer3', 'jachin', 'boas', 'gebaelk', 'dach', 'tor', 'gold'],
  punkteMax: 300000,     // mehr nimmt der Server nicht an (werkzeuge/sql/supabase-1.44.0-tempel.sql)
  ranglisteAnzahl: 20,
  // Einmalige Segen-Preise der Rangliste („Belohnung in ein paar Tagen“, Lukas 02.01.2027). Beträge wie bei Himmelfahrt, Stichzeit Vorschlag Claude.
  // Ausgezahlt wird auf dem Server (dieselben Zahlen in werkzeuge/sql/supabase-1.44.0-tempel-preise.sql).
  belohnung: {
    bis: '2027-01-06T18:00:00+01:00',
    plaetze: [
      { von: 1, bis: 1, segen: 867 },
      { von: 2, bis: 2, segen: 667 },
      { von: 3, bis: 3, segen: 567 },
      { von: 4, bis: 5, segen: 467 },
      { von: 6, bis: 10, segen: 367 },
    ],
  },
};
