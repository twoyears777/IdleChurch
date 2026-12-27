// INHALT: Match-Spiel in der Wüste (ab 1.26.0, Wunsch Lukas 26.12.2026: „du wirst stärker und Last Man Standing“; Name noch offen).
// Seit 27.12.2026 „Riesen“ (Go Lukas): Manna ist Größe, Kraft und Leben in einem. Treffer lassen Manna herausplatzen, ohne Manna ist man beim nächsten Treffer raus.
// Nur Werte, keine Logik. Alle Zahlen Vorschlag Claude, abgestimmt mit werkzeuge/match/abstimmen.mjs (Bots gegen Bots).
// Längen in „Feldern“ (1 Feld ≈ Breite einer Figur), Zeiten in Sekunden. Regeln: js/logik/match.js.
export const MATCH = {
  takt: 30,            // Rechenschritte je Sekunde, unabhängig von den Bildern je Sekunde
  figurenAnzahl: 4,    // du + Bots (Lukas 26.12.2026: „8 Spieler sind glaub zu viel für den Anfang“)
  feld: 24,            // Karte ist quadratisch
  koerper: 0.45,       // halbe Breite einer Figur bei Größe 1
  // Kartenlevel zählt nicht: Jede Runde startet jeder gleich.
  figuren: {
    mose: { weite: 4.1, breit: 0.85, tempo: 3.2, flug: 8, durch: true, spezial: 'wasserwand' }, // breite Welle, trifft mehrere
    paulus: { weite: 5.5, breit: 0.45, tempo: 3.2, flug: 11, durch: false, spezial: 'zelt' },    // schmal und weit
  },
  ruheSek: 8,          // ruhiger Anfang: nur sammeln
  angriffe: 3,         // Vorrat
  ladenSek: 1.8,       // je Angriff
  pauseSek: 0.5,       // zwischen zwei Angriffen
  zielhilfe: 12,       // 256stel-Kreis (≈ 17 Grad): beim genauen Zielen rastet der Schuss so weit ein
  vorhalten: 0.6,      // beim Antippen: so viel der Laufbewegung wird vorausgezielt
  // Größe = klein + je × Manna (höchstens deckel Stück zählen). Riesen laufen langsamer (schnell − bremse × Manna, nie unter lahm),
  // schießen dafür weiter (weite = Anteil, der mitwächst) und breiter.
  groesse: { klein: 0.65, je: 0.075, deckel: 24, schnell: 1.12, bremse: 0.022, lahm: 0.62, weite: 0.15 },
  manna: {
    start: 3, boden: 7, alleSek: 4, fallSek: 1.1, greifen: 0.85, // boden = liegt am Anfang da
    jeTreffer: 3, anteil: 0.3,                       // so viel platzt je Treffer heraus: 3 + 30 %
    streu: 2, zug: 0.6, fliegtSek: 0.47,             // wie weit es fliegt, wie weit zum Schützen hin, wie lange
    schutzSek: 1.5,                                  // unverwundbar, wenn das letzte Manna weg ist
    faulAb: 14, faulSek: 1.5, faulStreu: 2.6,        // darüber fällt alle 1,5 s eins herunter (gehortetes Manna verdirbt, 2. Mose 16,20)
    verwehtAb: 0.5,                                  // so weit hinter dem Sturmrand weht liegendes Manna weg
  },
  sturm: { abSek: 20, zuSek: 70, jeSek: 0.73, versatz: 3.5 },            // jeSek = so oft kostet er ein Manna, versatz = Mitte wandert zufällig
  spezial: {
    treffer: 4,        // so viele Treffer laden sie voll
    wasserwand: { abstand: 2.3, saeulen: 5, luecke: 1.0, radius: 0.55, sek: 4.5 },
    zelt: { abstand: 1.5, radius: 0.95, sek: 7, haelt: 4 },               // haelt = so viele Treffer fängt es ab
  },
  busch: { nah: 2.2, verraetSek: 0.8, passt: 1.2 },  // im Busch sieht man dich nur aus der Nähe oder kurz nach einem Angriff; größer als passt (ab 8 Manna) schaut man heraus
  start: 0.42,         // Startkreis (Anteil der Karte)
  felsen: [[6.2, 6.4, 1.15], [17.8, 6.4, 1.15], [6.2, 17.6, 1.15], [17.8, 17.6, 1.15], [12, 9.0, 0.85], [12, 15.0, 0.85]],
  buesche: [[9.0, 12, 1.1], [15.0, 12, 1.1], [12, 4.6, 1.2], [12, 19.4, 1.2], [3.4, 12, 1.1], [20.6, 12, 1.1]],
  // Bots wachsen mit: können = 0…1. Nach jeder Runde rückt der Wert nach (Sieg = schwerer, Letzter = leichter).
  // Können steuert nur Zielen, Ausweichen und Reaktion (denkenSek + traegeSek × fehlendes Können), die Taktik ist für alle gleich.
  bots: { start: 0.3, leicht: 0.12, schwer: 0.95, jePlatz: [0.07, 0.02, -0.02, -0.06], streuung: 0.12, denkenSek: 0.07, traegeSek: 0.3, feuer: 0.6, daneben: 34, scheu: 2 },
};
