// INHALT: Rainbow-Karte „ICH BIN“ (ab 1.41.0, Wunsch Lukas 26.12.2026, Go 01.01.2027): die Dreieinigkeit, aus drei wird eins.
// Kein Charakter in den Listen (zählt nicht im Album, nicht in Truhen, Shop, Auswahl), sondern eine eigene Karte ohne Level.
// Weg: alle drei Legendären besitzen → drei Lichter (Quests) → Finale in DESERT → Lichtsäule antippen. Kein Glück.
// Logik: js/logik/ichbin.js. Texte: TEXTE.ichbin. Werte Vorschlag Claude (docs/BALANCING-PRUEFEN.md), Finale von Lukas.
export const ICHBIN = {
  schalter: 'ichbin',
  // die drei Lichter, Reihenfolge wie auf der Karte. feld = Zähler in dauerhaft.ichbin
  lichter: [
    { id: 'jahwe', feld: 'prestiges', ziel: 12 }, // Prestiges, bei denen sein erschaffenes Ministry gebaut war
    { id: 'jesus', feld: 'wunder', ziel: 21 },
    { id: 'geist', feld: 'flammen', ziel: 300 },
  ],
  // Finale (Lukas 01.01.2027): eine Runde mit so vielen echten Leuten ODER so viele Siege gegen Bots, ab alle Lichter brennen
  finale: { leute: 3, siege: 5 },
  // „Drei in eins“, einmal je Durchlauf
  wirkung: {
    dauerSek: 33,
    minutenProSek: 2, // so viel Zeit vergeht je Sekunde → 66 Minuten
    tippSek: 10, // jeder Tipp auf eine Flamme: so viele Sekunden Ertrag aller gebauten Ministries
    tippsMax: 99, // höchstens je Einsatz (Schutz vor Auto-Klickern)
    tippPauseMs: 500, // so lange ist die Flamme eines Ministrys nach einem Tipp weg
    bonus: 0.05, // Regenbogen: so viel mehr Spenden bis zum Prestige
  },
};
