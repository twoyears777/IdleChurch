// INHALT: Charakter Heiliger Geist – legendäre Karte (ab 1.0.0, Wunsch Lukas 14.12.2026: Dreieinigkeit).
// Steht auf dem Marktplatz neben Jesus (design/marktplatz.js). Darstellung: Taube mit Flammen, ohne Witz (Design-Leitlinien).
// Fähigkeit „Pfingstfeuer“ (Idee Claude G2, Auswahl Lukas): Antippen entzündet eine Flamme auf einem gebauten Ministry.
// Solange sie brennt, läuft dieses Ministry tempo-mal so schnell. Tippt man die Flamme an, bevor sie erlischt, springt sie
// zum nächsten Ministry (Kette); verpasst man sie, ist die Kette vorbei. Danach Abklingzeit. Logik: js/logik/geist.js.
// Karten nur aus der Goldtruhe (wie Jesus), nur bei Schalter 'dreieinigkeit'.
// Name hier einfach ändern (die id bleibt, sonst geht der Spielstand verloren). Aussehen in design/aussehen.js.
export default {
  id: 'geist',
  name: 'Heiliger Geist',
  seltenheit: 'legendaer',
  ministry: null,
  schalter: 'dreieinigkeit',
  pfingstfeuer: {
    // Werte Vorschlag Claude (docs/BALANCING-PRUEFEN.md); 1.1.0 stärker (Wunsch Lukas): Tempo 10 statt 5, 15 s statt 8 s, 8 h statt 12 h
    tempo: 10, // so viel schneller läuft das Ministry, auf dem die Flamme brennt
    flammeSek: 15, // so lange brennt eine Flamme, bevor sie erlischt
    spruenge: 4, // Lv. 1: so viele Flammen höchstens in einer Kette
    spruengeProStufe: 1, // Lv. 2–10: +1 je Level → Lv. 10: 13
    spruengeProStufeAb11: 0.5, // Lv. 11–30: +0,5 je Level (abgerundet) → Lv. 30: 23
    abklingStunden: 8,
    abklingWenigerProStufe: 0.25, // Lv. 10: 5,75 h
    abklingWenigerProStufeAb11: 0.05, // Lv. 30: 4,75 h
  },
};
