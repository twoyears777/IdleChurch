// INHALT: Pass „Die gute Rase“ (ab 0.23.0, Wunsch Lukas). Nur Werte, keine Logik (Logik: js/logik/pass.js).
// Name, Texte: texte.js → pass. Bilder: design/assets.js → pass.
//
// Neuer Pass später (Wunsch Lukas: „bau es so dass wir hier beides easy bauen können“):
//  - neuen Eintrag mit neuer id in PAESSE hinten anhängen (oder AKTUELLER_PASS auf die neue id setzen).
//  - Der Spielstand merkt sich Fortschritt pro Pass-id; ein neuer Pass startet bei 0.
//  - nachAblauf: 'verschwinden' = Pass endet, Symbol weg, nicht Abgeholtes verfällt (erster Pass, Entscheidung Lukas).
//    ab 0.56.0 (Go Lukas 07.12.2026): abholTage = nach dem Ablauf so viele Tage nur noch Erreichtes abholen (keine neuen XP),
//    das Symbol bleibt nur, solange noch etwas abholbar ist; danach verfällt der Rest (gilt für 'verschwinden').
//    'gutschreiben' = beim Ablauf wird alles Erreichte, noch nicht Abgeholte automatisch gutgeschrieben (vorbereitet).
//  - folgt: id des nächsten Passes, der direkt nach dem Ablauf startet (null = keiner, erster Pass).
//
// Werte Vorschlag Claude (01.12.2026), offen im Balancing-Chat (docs/BALANCING-PRUEFEN.md):
//  dauerTage   = Countdown im Spiel (14 Tage, Wunsch Lukas); die 25 Stufen sind auf ca. 12 Tage viel Spielen ausgelegt.
//  xpStufe1 / xpWachstum = XP für Stufe n: xpStufe1 × xpWachstum^(n−1), auf 5 gerundet (skalierend, Wunsch Lukas).
//    75 × 1,07^(n−1): Stufe 1 = 75 XP, Stufe 25 ≈ 380 XP, zusammen ≈ 4.750 XP (≈ 400 XP pro Tag bei viel Spielen).
//    Ab 0.23.1 (Balancing-Chat, aus der Simulation): XP-Quellen ≈ ×0,6 → viel Stufe 25 an Tag 12, wenig Stufe 13 an Tag 14.
//    Prüfen: npm run sim:prestige (Zeilen „Pass-XP pro Tag“ und „Pass-Stufe nach Tag“).
//  xp          = Pass-XP je Ereignis (Quellen Wunsch Lukas: Truhen öffnen, Karten verbessern, Prestige, Boni).
//    bonusMaxProLauf: Boni zählen pro Durchlauf höchstens so viele XP (Wunsch Lukas: nach dem Prestige kommen sehr viele Boni schnell).
//
// Belohnungen (Art):
//  segen   { menge }                     Segen aufs Konto
//  tempo   { faktor, minuten }           Geschwindigkeits-Bonus, startet sofort beim Abholen
//  spenden { minuten }                   so viele Minuten des aktuellen Ertrags aller gebauten Ministries (skaliert mit dem Einkommen)
//  truhe   { truhe }                     Truhe gratis öffnen (id aus js/inhalte/truhen.js) – Kisten mit gewöhnlichen Karten
//  karte   { charakter, anzahl }         feste Karten (für alle gleich, Wunsch Lukas); die erste schaltet frei, weitere zählen fürs Level
//
// Karten im ersten Pass (Auswahl Claude, Wunsch Lukas „merke dir welche wir hatten“):
//  Eva (Ultra Selten) ganz am Anfang (Stufe 1) und nochmal 5 (Stufe 17, reicht für Lv. 2),
//  David (Selten) 5, Ester (Sehr Selten) 5, Abraham (Sehr Selten) 5, Elia (Ultra Selten) 6 am Ende (freischalten + Lv. 2).
//  Liste aller Pässe mit ihren Karten: docs/SPIELKONZEPT.md → „Pass“.

export const PAESSE = [
  {
    id: 'rase1',
    dauerTage: 14,
    // ab 1.3.1 (Hotfix, Lukas 15.12.2026: „Spieler sind noch in Die gute Rase“): festes Ende für alle – vorher 14 Tage ab dem
    // eigenen ersten Start, spätere/neue Spieler hingen noch in Pass 1. 15.12.2026 00:00 (Berlin) = 14.12. 23:00 UTC (Vorschlag Claude).
    endeFest: Date.UTC(2026, 11, 14, 23, 0, 0),
    // ab 1.2.0 (Wunsch Lukas 14.12.2026: neuer Pass, sobald der alte endet): folgt rase2. Mit Nachfolger gibt es keine
    // Abholfrist mehr (der neue Pass läuft sofort) – deshalb wird Erreichtes, nicht Abgeholtes beim Ablauf gutgeschrieben (Vorschlag Claude).
    nachAblauf: 'gutschreiben',
    abholTage: 3, // ab 0.56.0 (Lukas 07.12.2026): Abholfrist nach dem Ablauf (gilt nur ohne Nachfolger)
    folgt: 'rase2',
    xpStufe1: 75,
    xpWachstum: 1.07,
    xp: { truhe: 6, korb: 3, questTruhe: 6, karteVerbessert: 9, prestige: 35, bonus: 1, bonusMaxProLauf: 20 },
    // ab 0.80.0 (Wunsch Lukas 10.12.2026): Bonusstufen nach der letzten Stufe, unbegrenzt (3a). XP je Bonusstufe =
    // xpAnteil × XP der letzten Stufe (2b: halb so viel, auf 5 gerundet), Segen abwechselnd aus der Liste (1c: 6 und 7).
    // Schalter 'passbonus' (js/inhalte/schalter.js). Offen im Balancing-Chat (docs/BALANCING-PRUEFEN.md).
    bonus: { xpAnteil: 0.5, segen: [6, 7] },
    stufen: [
      { art: 'karte', charakter: 'eva', anzahl: 1 },          // 1
      { art: 'segen', menge: 5 },                             // 2
      { art: 'tempo', faktor: 2, minuten: 5 },                // 3
      { art: 'truhe', truhe: 'holz' },                        // 4
      { art: 'spenden', minuten: 10 },                        // 5
      { art: 'segen', menge: 10 },                            // 6
      { art: 'karte', charakter: 'david', anzahl: 5 },        // 7
      { art: 'tempo', faktor: 2, minuten: 10 },               // 8
      { art: 'truhe', truhe: 'eisen' },                       // 9
      { art: 'segen', menge: 15 },                            // 10
      { art: 'spenden', minuten: 20 },                        // 11
      { art: 'karte', charakter: 'ester', anzahl: 5 },        // 12
      { art: 'tempo', faktor: 2, minuten: 15 },               // 13
      { art: 'segen', menge: 20 },                            // 14
      { art: 'truhe', truhe: 'eisen' },                       // 15
      { art: 'spenden', minuten: 30 },                        // 16
      { art: 'karte', charakter: 'eva', anzahl: 5 },          // 17
      { art: 'segen', menge: 25 },                            // 18
      { art: 'tempo', faktor: 3, minuten: 10 },               // 19
      { art: 'karte', charakter: 'abraham', anzahl: 5 },      // 20
      { art: 'truhe', truhe: 'bronze' },                      // 21
      { art: 'spenden', minuten: 45 },                        // 22
      { art: 'segen', menge: 40 },                            // 23
      { art: 'truhe', truhe: 'silber' },                      // 24
      { art: 'karte', charakter: 'elia', anzahl: 6 },         // 25
    ],
  },
  // ab 1.2.0 (Wunsch Lukas 14.12.2026): Pass 2 „Die Jagd nach der Dreieinigkeit“ (Name Lukas), startet je Spieler direkt
  // nach dem Ende von rase1. Belohnungen stärker als rase1 (Wunsch Lukas „verbessern“, Auswahl „Stark + Episch“; Werte Vorschlag Claude):
  // Segen ca. ×1,5, Truhen eine Stufe besser, Stufe 24 Goldtruhe gratis (ohne epischen Preis, Inhalt wie gekauft, ohne Legendär),
  // Tempo länger, Spenden länger, Stufe 21 eine epische Karte (Isaak), Bonusstufen 9/10 statt 6/7 Segen.
  // Karten wie rase1, andere Charaktere derselben Seltenheit: Salomo (statt Eva), Gideon (David), Ruth (Ester), Stephanus (Abraham), Josua (Elia).
  // Aussehen eigenes Fenster: design/elemente-17o-pass-dreieinigkeit.css (über data-pass="rase2").
  {
    id: 'rase2',
    dauerTage: 14,
    nachAblauf: 'verschwinden',
    abholTage: 3,
    folgt: null,
    xpStufe1: 75,
    xpWachstum: 1.07,
    xp: { truhe: 6, korb: 3, questTruhe: 6, karteVerbessert: 9, prestige: 35, bonus: 1, bonusMaxProLauf: 20 },
    bonus: { xpAnteil: 0.5, segen: [9, 10] },
    stufen: [
      { art: 'karte', charakter: 'salomo', anzahl: 1 },       // 1
      { art: 'segen', menge: 8 },                             // 2
      { art: 'tempo', faktor: 2, minuten: 10 },               // 3
      { art: 'truhe', truhe: 'eisen' },                       // 4
      { art: 'spenden', minuten: 15 },                        // 5
      { art: 'segen', menge: 15 },                            // 6
      { art: 'karte', charakter: 'gideon', anzahl: 5 },       // 7
      { art: 'tempo', faktor: 2, minuten: 15 },               // 8
      { art: 'truhe', truhe: 'bronze' },                      // 9
      { art: 'segen', menge: 25 },                            // 10
      { art: 'spenden', minuten: 30 },                        // 11
      { art: 'karte', charakter: 'ruth', anzahl: 5 },         // 12
      { art: 'tempo', faktor: 2, minuten: 25 },               // 13
      { art: 'segen', menge: 30 },                            // 14
      { art: 'truhe', truhe: 'silber' },                      // 15
      { art: 'spenden', minuten: 45 },                        // 16
      { art: 'karte', charakter: 'salomo', anzahl: 5 },       // 17
      { art: 'segen', menge: 40 },                            // 18
      { art: 'tempo', faktor: 3, minuten: 15 },               // 19
      { art: 'karte', charakter: 'stephanus', anzahl: 5 },    // 20
      { art: 'karte', charakter: 'isaak', anzahl: 1 },        // 21 episch
      { art: 'spenden', minuten: 60 },                        // 22
      { art: 'segen', menge: 60 },                            // 23
      { art: 'truhe', truhe: 'gold' },                        // 24
      { art: 'karte', charakter: 'josua', anzahl: 6 },        // 25
    ],
  },
];

export const AKTUELLER_PASS = 'rase1';
