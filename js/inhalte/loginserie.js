// INHALT: Login-Serie (ab 0.58.0, Wunsch Lukas „7 Tage in Folge gibts Bonus“). Nur Werte, keine Logik (Logik: js/logik/loginserie.js).
// Texte: texte/spiel.js → loginSerie. Regeln (Entscheidung Lukas, 07.12.2026):
//  - ein Login zählt einmal pro Kalendertag (Gerätezeit, Wechsel um 0:00 Uhr)
//  - verpasster Tag = Serie beginnt wieder bei Tag 1; nach Tag 7 beginnt sie von vorn
//  - kein automatisches Fenster, nur ein Knopf links unter dem Feedback mit roter Markierung
//
// tage = Belohnungen je Tag (Tag 1 … 7), jede eine Liste. Arten wie im Pass (js/inhalte/pass.js):
//  segen { menge } · spenden { minuten } · truhe { truhe } (id aus js/inhalte/truhen.js) · tempo { faktor, minuten } · karte { charakter, anzahl }
// Werte Vorschlag Claude, von Lukas freigegeben (07.12.2026); offen im Balancing-Chat (docs/BALANCING-PRUEFEN.md).
export const LOGIN_SERIE = {
  tage: [
    [{ art: 'segen', menge: 5 }],
    [{ art: 'truhe', truhe: 'holz' }],
    [{ art: 'segen', menge: 10 }],
    [{ art: 'spenden', minuten: 30 }],
    [{ art: 'segen', menge: 15 }],
    [{ art: 'truhe', truhe: 'eisen' }],
    [{ art: 'truhe', truhe: 'silber' }, { art: 'segen', menge: 25 }],
  ],
};
