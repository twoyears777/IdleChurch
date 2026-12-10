// INHALT: Charakter Ruth – sehr seltene Karte (ab 0.32.0, Wunsch Lukas).
// Ruth gehört zu keinem Ministry und steht im Dorfrand oben bei einem kleinen Getreidefeld (design/dorfrand.js).
// Fähigkeit „Ähren sammeln“ (Wunsch Lukas): solange sie sammelt, legt sie von jeder von Hand eingesammelten Spende
// (Ministry ohne AUTO antippen; nicht AUTO, nicht offline) noch einmal Betrag × Faktor in ihren Vorrat.
// Antippen zahlt den Vorrat aus, danach Abklingzeit (in der Zeit sammelt sie nicht). Logik: js/logik/ruth.js.
// Karten gibt es aus allem, was sehr seltene Karten bringt (wie Ester/Stephanus).
// Name hier einfach ändern (die id bleibt, sonst geht der Spielstand verloren). Aussehen in design/aussehen.js.
export default {
  id: 'ruth',
  name: 'Ruth',
  seltenheit: 'sehrSelten',
  ministry: null,
  // Lv. 1: eingesammelte Spenden ×1,0, Abklingzeit 15 Minuten (Wunsch Lukas).
  // Steigerung abwechselnd (Vorschlag Claude, Muster wie Eva): gerade Level +faktorProStufe (Lv. 2, 4, …),
  // ungerade Level ab 3 −abklingProStufe Minuten (Lv. 3, 5, …), nie unter abklingMinMinuten. Lv. 10: ×2,25, 11 Minuten.
  ruthSammeln: { faktor: 1, abklingMinuten: 15, faktorProStufe: 0.25, abklingProStufe: 1, abklingMinMinuten: 8 },
  // ab 0.88.1 (Wunsch Lukas 10.12.2026, Notizen in der Charakter-Übersicht; Zahlen Vorschlag Claude, Go Lukas):
  // neue Werte, gelten nur mit Schalter „gabenneu“ (js/logik/gabenneu.js), sonst die Werte oben.
  gabenNeu: {
    ruthSammeln: { faktor: 1, abklingMinuten: 15, faktorProStufe: 0.5, abklingProStufe: 1, abklingMinMinuten: 8 },
  },
};
