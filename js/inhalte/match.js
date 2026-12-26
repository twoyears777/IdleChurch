// INHALT: Match-Spiel in der Wüste (ab 1.26.0, Wunsch Lukas 26.12.2026: „du wirst stärker und Last Man Standing“; Name noch offen).
// Nur Werte, keine Logik. Alle Zahlen Vorschlag Claude, abgestimmt mit werkzeuge/match/abstimmen.mjs (Bots gegen Bots).
// Längen in „Feldern“ (1 Feld ≈ Breite einer Figur), Zeiten in Sekunden. Regeln: js/logik/match.js.
export const MATCH = {
  takt: 30,            // Rechenschritte je Sekunde, unabhängig von den Bildern je Sekunde
  figurenAnzahl: 4,    // du + Bots (Lukas 26.12.2026: „8 Spieler sind glaub zu viel für den Anfang“)
  feld: 24,            // Karte ist quadratisch
  koerper: 0.45,       // halbe Breite einer Figur
  // Kartenlevel zählt nicht: Jede Runde startet jeder gleich.
  figuren: {
    mose: { kraft: 100, wucht: 15, weite: 3.8, breit: 0.85, tempo: 3.2, flug: 8, durch: true, spezial: 'wasserwand' }, // breite Welle, trifft mehrere
    paulus: { kraft: 100, wucht: 16, weite: 5.5, breit: 0.45, tempo: 3.2, flug: 11, durch: false, spezial: 'zelt' },    // schmal und weit
  },
  ruheSek: 8,          // ruhiger Anfang: nur sammeln
  angriffe: 3,         // Vorrat
  ladenSek: 1.8,       // je Angriff
  pauseSek: 0.5,       // zwischen zwei Angriffen
  zielhilfe: 12,       // 256stel-Kreis (≈ 17 Grad): beim genauen Zielen rastet der Schuss so weit ein
  vorhalten: 0.6,      // beim Antippen: so viel der Laufbewegung wird vorausgezielt
  regenNachSek: 3, regenJeSek: 0.07,   // Kraft kommt zurück, wenn man Ruhe hat
  manna: { start: 7, alleSek: 4, fallSek: 1.1, plus: 0.1, hoechstens: 15, greifen: 0.85, verlust: 0.5 }, // plus = Kraft und Wucht je Stück
  sturm: { abSek: 20, zuSek: 80, schadenJeSek: 0.12, versatz: 3.5 },     // schaden = Anteil der Kraft, versatz = Mitte wandert zufällig
  spezial: {
    treffer: 4,        // so viele Treffer laden sie voll
    wasserwand: { abstand: 2.3, saeulen: 5, luecke: 1.0, radius: 0.55, sek: 4.5 },
    zelt: { abstand: 1.5, radius: 0.95, sek: 7, haelt: 4 },               // haelt = so viele Treffer fängt es ab
  },
  busch: { nah: 2.2, verraetSek: 0.8 },  // im Busch sieht man dich nur aus der Nähe oder kurz nach einem Angriff
  start: 0.42,         // Startkreis (Anteil der Karte)
  felsen: [[6.2, 6.4, 1.15], [17.8, 6.4, 1.15], [6.2, 17.6, 1.15], [17.8, 17.6, 1.15], [12, 9.0, 0.85], [12, 15.0, 0.85]],
  buesche: [[9.0, 12, 1.1], [15.0, 12, 1.1], [12, 4.6, 1.2], [12, 19.4, 1.2], [3.4, 12, 1.1], [20.6, 12, 1.1]],
  // Bots wachsen mit: können = 0…1. Nach jeder Runde rückt der Wert nach (Sieg = schwerer, Letzter = leichter).
  bots: { start: 0.3, leicht: 0.12, schwer: 0.95, jePlatz: [0.07, 0.02, -0.02, -0.06], streuung: 0.12, denkenSek: 0.13 },
};
