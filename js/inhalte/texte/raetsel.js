// INHALT: Texte der Jüngerschaftsschule und der Jünger-Rätsel (ab 1.12.0, Wunsch Lukas 20.12.2026).
// Alle Texte Vorschlag Claude, von Lukas freigegeben 20.12.2026 („Texte passen“).
export const TEXTE_RAETSEL = {
  raetsel: {
    titel: 'Jünger-Rätsel',
    schliessen: 'Schließen',
    regel: 'In jede Zeile, jede Spalte und jede Farbe kommt genau ein Jünger. Jünger dürfen sich nicht berühren – auch nicht schräg.',
    bedienung: 'Einmal tippen: Kreuz. Zweimal: Jünger. Dreimal: leer.',
    leeren: 'Leeren',
    feldLabel: (zeile, spalte, inhalt) => `Zeile ${zeile}, Spalte ${spalte}: ${inhalt}`,
    inhalt: ['leer', 'Kreuz', 'Jünger'],
    fehler: 'Hier stimmt etwas nicht.',
    geschafft: 'Geschafft!',
    weiter: 'Nächstes Rätsel',
    freigeschaltet: 'Die Jüngerschaftsschule ist jetzt freigeschaltet. Nach dem nächsten Prestige kannst du sie auswählen.',
    levelHoch: (level) => `Jüngerschaftsschule erreicht Lv. ${level}!`,
    fortschritt: (anzahl, noetig) => `${anzahl}/${noetig} Rätsel`,
    bisFrei: 'Löse ein Rätsel, um die Jüngerschaftsschule freizuschalten.',
    bisLevel: (rest, level) => (rest === 1 ? `Noch 1 Rätsel bis Lv. ${level}` : `Noch ${rest} Rätsel bis Lv. ${level}`),
    hoechstes: 'Höchstes Level erreicht – Rätsel gehen trotzdem weiter.',
    geloest: (n) => (n === 1 ? '1 Rätsel gelöst' : `${n} Rätsel gelöst`),
    groesse: (n) => `${n} × ${n}`,
    level: (n) => `Lv. ${n}`,
    // Knopf in der Sammlung (Reiter Ministries) und auf der Karte der Jüngerschaftsschule
    knopf: 'Jünger-Rätsel',
    knopfInfo: 'Löse Rätsel und level die Jüngerschaftsschule.',
    loesen: 'Rätsel lösen',
    kartenWoher: 'Die Jüngerschaftsschule levelt nur über gelöste Jünger-Rätsel – nicht über Karten oder Segen.',
  },
};
