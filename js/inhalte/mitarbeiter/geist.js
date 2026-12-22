// INHALT: Charakter Heiliger Geist – legendäre Karte (ab 1.0.0, Wunsch Lukas 14.12.2026: Dreieinigkeit).
// Steht auf dem Marktplatz neben Jesus (design/marktplatz.js). Darstellung: Taube mit Flammen, ohne Witz (Design-Leitlinien).
// Fähigkeit „Pfingstfeuer“ (Idee Claude G2, Auswahl Lukas; ab 1.23.0 neu, Idee aus Feedback #27, Go Lukas 22.12.2026):
// Antippen entzündet eine Flamme auf einem gebauten Ministry. Tippt man sie an, bevor sie erlischt, zählt das als Treffer:
// sofort Ertrag der ganzen Kirche, und die Flamme springt weiter. Jede Flamme brennt kürzer als die davor (höhere Level:
// weniger steil); verpasst man sie, ist die Kette vorbei. Danach Abklingzeit. Logik: js/logik/geist.js.
// Karten nur aus der Goldtruhe (wie Jesus), nur bei Schalter 'dreieinigkeit'.
// Name hier einfach ändern (die id bleibt, sonst geht der Spielstand verloren). Aussehen in design/aussehen.js.
export default {
  id: 'geist',
  name: 'Heiliger Geist',
  seltenheit: 'legendaer',
  ministry: null,
  schalter: 'dreieinigkeit',
  pfingstfeuer: {
    // Werte Vorschlag Claude (docs/BALANCING-PRUEFEN.md, 1.23.0). Bis 1.22.0: ein Ministry ×10 schnell, 15 s je Flamme.
    flammeSek: 6, // so lange brennt die erste Flamme
    // Stützwerte je Level, dazwischen gleichmäßig: [Lv. 1, Lv. 10, Lv. 30]
    kuerzer: [0.10, 0.06, 0.04], // jede weitere Flamme brennt um diesen Anteil kürzer
    treffer: [25, 40, 60], // so viele Treffer höchstens in einer Kette (Schutz vor Auto-Klickern)
    ertragSek: 60, // Lv. 1: jeder Treffer bringt so viele Sekunden Ertrag aller gebauten Ministries (ohne Tempo-Knopf/Eva)
    ertragSekProStufe: 2, // je Level +2 s → Lv. 10: 78 s, Lv. 30: 118 s
    abklingStunden: 8,
    abklingWenigerProStufe: 0.25, // Lv. 10: 5,75 h
    abklingWenigerProStufeAb11: 0.05, // Lv. 30: 4,75 h
  },
};
