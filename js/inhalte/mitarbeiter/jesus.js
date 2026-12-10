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
    minuten: 30,
    minutenProStufe: 10,
    abklingStunden: 24,
    abklingWenigerProStufe: 1,
    // Lv. 11–30 (ab 0.86.0, Wunsch Lukas; Vorschlag Claude): +5 Minuten (halbe Steigerung) und −15 Minuten Abklingzeit je Level
    // → Lv. 30: 3 h 40 min / 10 h
    minutenProStufeAb11: 5,
    abklingWenigerProStufeAb11: 0.25,
  },
};
