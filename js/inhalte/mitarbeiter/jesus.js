// INHALT: Charakter Jesus – erste legendäre Karte (ab 0.53.0, Wunsch Lukas).
// Jesus gehört zu keinem Ministry und steht auf dem Marktplatz (Reserve-Platz, design/marktplatz.js).
// Fähigkeit „Wunder“ (Wunsch Lukas): Antippen spult die Zeit vor – alle Ministries laufen, als wäre die Zeit vergangen
// (voller Ertrag, nicht nur der Offline-Anteil), und alle Uhren (Korb, Karren, Pfarrer, Zeit-Charaktere, Eva, Ruth …)
// rücken um dieselbe Zeit vor. Danach Abklingzeit. Logik: js/logik/jesus.js.
// Karten gibt es nur aus der Goldtruhe (js/inhalte/truhen.js). Darstellung würdevoll, ohne Witz (Design-Leitlinien).
// Name hier einfach ändern (die id bleibt, sonst geht der Spielstand verloren). Aussehen in design/aussehen.js.
export default {
  id: 'jesus',
  name: 'Jesus',
  seltenheit: 'legendaer',
  ministry: null,
  jesusWunder: {
    // Lv. 1: 30 Minuten vorspulen, 24 h Abklingzeit (Wunsch Lukas).
    // Je Level +10 Minuten und −1 h Abklingzeit (Vorschlag Claude, Wunsch Lukas „beides“) → Lv. 10: 2 h / 15 h.
    // 1.1.0 (Wunsch Lukas „zu weak“, Werte Vorschlag Claude): Lv. 1 60 Min. / 18 h statt 30 Min. / 24 h,
    // Abklingzeit −0,5 h je Level → Lv. 10: 2 h 30 / 13,5 h, Lv. 30: 4 h 10 / 8,5 h. Prüfen: docs/BALANCING-PRUEFEN.md
    minuten: 60,
    minutenProStufe: 10,
    abklingStunden: 18,
    abklingWenigerProStufe: 0.5,
    // Lv. 11–30 (ab 0.86.0, Wunsch Lukas; Vorschlag Claude): +5 Minuten (halbe Steigerung) und −15 Minuten Abklingzeit je Level
    minutenProStufeAb11: 5,
    abklingWenigerProStufeAb11: 0.25,
  },
};
