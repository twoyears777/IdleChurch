// INHALT: Match-Spiel in der Wüste (ab 1.26.0, Wunsch Lukas 26.12.2026: „du wirst stärker und Last Man Standing“; Name noch offen).
// Seit 27.12.2026 (Wunsch Lukas): alle gleich groß, jeder hat 3 Leben, ein Treffer kostet eins. Manna ist selten und gibt eins zurück.
// Nur Werte, keine Logik. Alle Zahlen Vorschlag Claude, abgestimmt mit werkzeuge/match/abstimmen.mjs (Bots gegen Bots).
// Längen in „Feldern“ (1 Feld ≈ Breite einer Figur), Zeiten in Sekunden. Regeln: js/logik/match.js.
export const MATCH = {
  takt: 30,            // Rechenschritte je Sekunde, unabhängig von den Bildern je Sekunde
  figurenAnzahl: 4,    // du + Bots (Lukas 26.12.2026: „8 Spieler sind glaub zu viel für den Anfang“)
  feld: 24,            // Karte ist quadratisch
  koerper: 0.5,        // halbe Breite einer Figur
  leben: 3,            // Lukas 27.12.2026: „maximal 3 leben“. Ein Treffer kostet eins
  schutzSek: 1.2,      // so lange zählt nach einem Treffer kein zweiter: Zeit zum Abhauen statt in zwei Sekunden raus
  // Kartenlevel zählt nicht: Jede Runde startet jeder gleich.
  figuren: {
    mose: { weite: 4.8, breit: 0.67, tempo: 3.6, flug: 6.8, durch: true, spezial: 'wasserwand' }, // breite Welle, trifft mehrere
    paulus: { weite: 5.6, breit: 0.24, tempo: 3.6, flug: 9, durch: false, spezial: 'zelt' },    // schmal und weit
  },
  angriffe: 3,         // Vorrat
  ladenSek: 2.6,       // je Angriff
  pauseSek: 0.6,       // zwischen zwei Angriffen
  zielhilfe: 12,       // 256stel-Kreis (≈ 17 Grad): beim genauen Zielen rastet der Schuss so weit ein
  vorhalten: 0.6,      // beim Antippen: so viel der Laufbewegung wird vorausgezielt
  manna: {
    beute: 1,                              // so viel lässt fallen, wer erledigt wird
    alleSek: 20, regenBis: 65, fallSek: 1.1, // dazu selten eins vom Himmel, nur solange noch mehr als zwei da sind
    greifen: 0.95, streu: 0.8, fliegtSek: 0.47, // greifen = so nah muss man heran, streu = so weit fliegt die Beute, fliegtSek = so lange
    verwehtAb: 0.5,                        // so weit hinter dem Sturmrand weht liegendes Manna weg
  },
  // Sturm: zieht sich zu und bleibt bei platz (Halbmesser) stehen, so passt der ganze Kampfplatz ins Bild. Ab dichtAb macht er ganz zu.
  sturm: { abSek: 15, zuSek: 45, platz: 6, dichtAb: 80, dichtSek: 12, jeSek: 2, versatz: 3.5 }, // jeSek = so oft kostet er ein Leben, versatz = Mitte wandert zufällig
  spezial: {
    treffer: 2,        // so viele Treffer laden sie voll
    wasserwand: { abstand: 2.3, saeulen: 5, luecke: 1.0, radius: 0.55, sek: 4.5 },
    zelt: { abstand: 1.5, radius: 0.95, sek: 7, haelt: 4 },               // haelt = so viele Treffer fängt es ab
  },
  busch: { nah: 2.2, verraetSek: 0.8 },  // im Busch sieht man dich nur aus der Nähe oder kurz nach einem Angriff
  start: 0.42,         // Startkreis (Anteil der Karte)
  felsen: [[6.2, 6.4, 1.15], [17.8, 6.4, 1.15], [6.2, 17.6, 1.15], [17.8, 17.6, 1.15], [12, 9.0, 0.85], [12, 15.0, 0.85]],
  buesche: [[9.0, 12, 1.1], [15.0, 12, 1.1], [12, 4.6, 1.2], [12, 19.4, 1.2], [3.4, 12, 1.1], [20.6, 12, 1.1]],
  // Bots wachsen mit: können = 0…1. Nach jeder Runde rückt der Wert nach (Sieg = schwerer, Letzter = leichter).
  // Können steuert nur Zielen, Ausweichen und Reaktion (denkenSek + traegeSek × fehlendes Können), die Taktik ist für alle gleich.
  bots: { start: 0.3, leicht: 0.12, schwer: 0.95, jePlatz: [0.07, 0.02, -0.02, -0.06], streuung: 0.12, denkenSek: 0.07, traegeSek: 0.3, feuer: 0.6, daneben: 40, scheu: 1 },
};
