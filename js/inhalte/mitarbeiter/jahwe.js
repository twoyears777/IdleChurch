// INHALT: Charakter Jahwe – legendäre Karte (ab 1.0.0, Wunsch Lukas 14.12.2026: Dreieinigkeit mit Jesus und dem Heiligen Geist).
// Jahwe gehört zu keinem Ministry und steht auf dem Marktplatz neben Jesus (design/marktplatz.js). Darstellung ohne Gesicht:
// Licht und Wolken (Design-Leitlinien: würdevoll, nie als Witzfigur).
// Fähigkeit „Es werde …“ (Idee Claude J1, Auswahl Lukas): Jahwe erschafft in jedem Durchlauf ein zusätzliches Ministry
// außerhalb der 7er-Rotation auf einem eigenen, leuchtenden Platz (Platz 8). Logik: js/logik/jahwe.js.
// Karten nur aus der Goldtruhe (wie Jesus), nur bei Schalter 'dreieinigkeit' (js/logik/dreieinigkeit.js).
// Name hier einfach ändern (die id bleibt, sonst geht der Spielstand verloren). Aussehen in design/aussehen.js.
export default {
  id: 'jahwe',
  name: 'Jahwe',
  seltenheit: 'legendaer',
  ministry: null,
  schalter: 'dreieinigkeit',
  schoepfung: {
    // Werte Vorschlag Claude (docs/BALANCING-PRUEFEN.md): das erschaffene Ministry bekommt Kosten, Ertrag und Dauer
    // von Platz platzWie (js/inhalte/plaetze.js) und dazu ertragFaktor × Spenden pro Durchlauf.
    platzWie: 5,
    ertragFaktor: 1.5, // Lv. 1
    ertragProStufe: 0.1, // Lv. 2–10: +0,1 je Level → Lv. 10: ×2,4
    ertragProStufeAb11: 0.05, // Lv. 11–30: +0,05 je Level → Lv. 30: ×3,4
  },
};
