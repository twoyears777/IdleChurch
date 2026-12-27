// INHALT: Match-Spiel in der Wüste (ab 1.26.0, Wunsch Lukas 26.12.2026: „du wirst stärker und Last Man Standing“; Name noch offen).
// Karte „Jericho“ (Go Lukas 27.12.2026): größer, taktisch, für alle vier Startplätze exakt gleich. Bei der siebten Posaune fällt die Stadtmauer.
// Seit 27.12.2026 (Wunsch Lukas): alle gleich groß, jeder hat 3 Leben, ein Treffer kostet eins. Manna ist selten und gibt eins zurück.
// Nur Werte, keine Logik. Alle Zahlen Vorschlag Claude, abgestimmt mit werkzeuge/match/abstimmen.mjs (Bots gegen Bots).
// Längen in „Feldern“ (1 Feld ≈ Breite einer Figur), Zeiten in Sekunden. Regeln: js/logik/match.js.
export const MATCH = {
  takt: 30,            // Rechenschritte je Sekunde, unabhängig von den Bildern je Sekunde
  figurenAnzahl: 4,    // du + Bots (Lukas 26.12.2026: „8 Spieler sind glaub zu viel für den Anfang“)
  feld: 32,            // Karte ist quadratisch (karte unten hat genau so viele Zeilen und Spalten)
  koerper: 0.5,        // halbe Breite einer Figur
  leben: 3,            // Lukas 27.12.2026: „maximal 3 leben“. Ein Treffer kostet eins
  schutzSek: 1.2,      // so lange zählt nach einem Treffer kein zweiter: Zeit zum Abhauen statt in zwei Sekunden raus
  // Kartenlevel zählt nicht: Jede Runde startet jeder gleich.
  figuren: {
    mose: { weite: 4.8, breit: 0.67, tempo: 2.4, flug: 5.2, durch: true, spezial: 'wasserwand' }, // breite Welle, trifft mehrere
    paulus: { weite: 5.6, breit: 0.24, tempo: 2.4, flug: 7.4, durch: false, spezial: 'zelt' },    // schmal und weit
  },
  angriffe: 3,         // Vorrat
  ladenSek: 2.6,       // je Angriff
  pauseSek: 0.6,       // zwischen zwei Angriffen
  zielhilfe: 12,       // 256stel-Kreis (≈ 17 Grad): beim genauen Zielen rastet der Schuss so weit ein
  vorhalten: 0.6,      // beim Antippen: so viel der Laufbewegung wird vorausgezielt
  manna: {
    beute: 1,                              // so viel lässt fallen, wer erledigt wird
    stadt: [[15, 16], [17, 16]],           // liegt von Anfang an in der Stadt: Alle wissen, wo es Leben gibt, und haben es gleich weit
    alleSek: 20, regenBis: 90, fallSek: 1.1, // nach dem Mauerfall kommt selten eins vom Himmel, immer genau in die Mitte und nur, wenn dort keins mehr liegt
    greifen: 0.95, streu: 0.8, fliegtSek: 0.47, // greifen = so nah muss man heran, streu = so weit fliegt die Beute, fliegtSek = so lange
    verwehtAb: 0.5,                        // so weit hinter dem Sturmrand weht liegendes Manna weg
  },
  posaunen: { anzahl: 7, alleSek: 4 },     // bei der letzten fällt die Stadtmauer
  // Sturm: zieht sich um die Stadt zu und bleibt bei platz (Halbmesser) stehen, so passt der ganze Kampfplatz ins Bild. Ab dichtAb macht er ganz zu.
  sturm: { abSek: 31, zuSek: 58, platz: 6.5, dichtAb: 100, dichtSek: 12, jeSek: 2 }, // jeSek = so oft kostet er ein Leben
  spezial: {
    treffer: 2,        // so viele Treffer laden sie voll
    wasserwand: { abstand: 2.3, saeulen: 5, luecke: 1.0, radius: 0.55, sek: 4.5 },
    zelt: { abstand: 1.5, radius: 0.95, sek: 7, haelt: 4 },               // haelt = so viele Treffer fängt es ab
  },
  busch: { nah: 2.2, verraetSek: 0.8 },  // im Busch sieht man dich nur aus der Nähe oder kurz nach einem Angriff
  // Die Karte: # Fels, S Stadtmauer (fällt um), B Busch, P Startplatz. Gebaut und geprüft mit werkzeuge/match/karte/plan.mjs, die Gleichheit prüft tests/match.test.mjs.
  karte: [
    '.........#............#.........',
    '.........#....BBBB....#.........',
    '..............BBBB..............',
    '................................',
    '....P.......##....##.......P....',
    '................................',
    '........#..............#........',
    '........#.....BBBB.....#........',
    '......###.....BBBB.....###......',
    '##.......BB..........BB.......##',
    '.........B............B.........',
    '...........SSSSSSSSSS...........',
    '....#......S........S......#....',
    '....#......S.#....#.S......#....',
    '.BB....BB..S........S..BB....BB.',
    '.BB....BB..S........S..BB....BB.',
    '.BB....BB..S........S..BB....BB.',
    '.BB....BB..S........S..BB....BB.',
    '....#......S.#....#.S......#....',
    '....#......S........S......#....',
    '...........SSSSSSSSSS...........',
    '.........B............B.........',
    '##.......BB..........BB.......##',
    '......###.....BBBB.....###......',
    '........#.....BBBB.....#........',
    '........#..............#........',
    '................................',
    '....P.......##....##.......P....',
    '................................',
    '..............BBBB..............',
    '.........#....BBBB....#.........',
    '.........#............#.........',
  ],
  // Bots wachsen mit: können = 0…1. Nach jeder Runde rückt der Wert nach (Sieg = schwerer, Letzter = leichter).
  // Können steuert nur Zielen, Ausweichen und Reaktion (denkenSek + traegeSek × fehlendes Können), die Taktik ist für alle gleich. jagd = Anteil, mit dem sie von sich aus jemanden suchen, ruhe = so weit um den Wunschabstand herum umkreisen sie nur, traegheit = so sehr halten sie ihre Richtung
  bots: { start: 0.3, leicht: 0.12, schwer: 0.95, jePlatz: [0.07, 0.02, -0.02, -0.06], streuung: 0.12, denkenSek: 0.07, traegeSek: 0.3, feuer: 0.6, daneben: 40, scheu: 1, jagd: 0.2, ruhe: 0.22, traegheit: 0.45 },
};
