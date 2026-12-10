// INHALT: Kurz-Event „Kritzel-Kirche“ (ab 0.82.0, Wunsch Lukas 10.12.2026): 48 Stunden, alles im Strichmännchen-/Skizzen-
// Stil (Bilder per Skript, werkzeuge/kritzel/bauen.py, ohne Canva). Vorlage rave-2026.js: ohne Kalender und Event-Truhe,
// dafür ein Event-Charakter: Kritzel-Kalle (sehr selten, nur während des Events aus den Truhen, js/inhalte/mitarbeiter/kalle.js).
// Nur Werte, keine Logik. Texte: js/inhalte/texte/events/kritzel-2026.js, Bilder: assets/events/kritzel/.
// Ministry-Namen Lukas („erstmal ja“), Gebäude (bildVon) und alle Zahlen Vorschlag Claude (wie Rave); Zahlen prüft der
// Balancing-Chat (docs/BALANCING-PRUEFEN.md).
// Termin offen (Lukas): Die Zeiten unten sind Platzhalter. Der Server-Schalter 'event:kritzel-2026' steht in
// js/inhalte/schalter.js auf AUS – erst mit 'tester' (Lukas testet ab testStart) bzw. 'an' und echten Zeiten startet es.
export default {
  id: 'kritzel-2026',
  bilder: 'kritzel',
  testStart: '2026-12-10T12:00:00+01:00',
  // ankuendigungAb: kommt mit dem echten Termin
  start: '2027-01-15T18:00:00+01:00', // Platzhalter
  ende: '2027-01-17T18:00:00+01:00', // Platzhalter (48 h)
  ranglisteEnde: '2027-01-17T18:00:00+01:00',
  belohnungBis: '2027-01-24T00:00:00+01:00', // Rangliste-Belohnung eine Woche abholbar (wie Rave)
  ministries: [
    { id: 'kreidegottesdienst', bildVon: 'jugendgottesdienst' }, // Kirchlein mit Tafel
    { id: 'malgruppe', bildVon: 'lobpreis' },                     // Haus mit Staffelei
    { id: 'bastelzelt', bildVon: 'pfadfinder' },                  // Zirkuszelt mit Schere und Kleber
    { id: 'kritzelbibel', bildVon: 'bibel' },                     // Haus als aufgeschlagenes Buch
    { id: 'comiccafe', bildVon: 'kirchencafe' },                  // Café mit Sprechblase
    { id: 'papierfliegerclub', bildVon: 'jugendkreis' },          // Turm mit Windsack
  ],
  // Baupreise der Plätze 1–6 in Buntstiften: wie Rave (gleiche 48-h-Kurve)
  bauenKosten: [0, 1.2e5, 1.5e6, 3e7, 4e8, 2.5e9],
  quests: [
    { art: 'stufen', ziel: 50 },
    { art: 'spenden', minuten: 30 },
    { art: 'schlitten', ziel: 2 },
  ],
  questTruhe: { sterneMinuten: 15, sterneMin: 50 },
  // Papierflieger (statt Equipment-Van): alle abstandSek, bringt Buntstifte = Minuten des Event-Ertrags (wie Rave)
  schlitten: { abstandSek: 1200, sterneMinuten: 15, sterneMin: 100 },
  kalender: null,
  countdown: true,
  charaktere: ['kalle'], // Kritzel-Kalle: nur während des Events in den Truhen (kalle.js → event)
  truhe: null, // keine Event-Truhe (Lukas)
  // Rangliste-Belohnungen wie Rave (nur Segen-Staffeln + Mose für Platz 1–2)
  belohnungen: [
    { bis: 1, segen: 300, ultra: 0, je: 0, karten: { mose: 3 } },
    { bis: 2, segen: 250, ultra: 0, je: 0, karten: { mose: 1 } },
    { bis: 3, segen: 200, ultra: 0, je: 0 },
    { bis: 10, segen: 150, ultra: 0, je: 0 },
    { bis: 50, segen: 100, ultra: 0, je: 0 },
    { bis: null, segen: 50, ultra: 0, je: 0 },
  ],
  abzeichen: true, // Kalles Karte zeigt „Kritzel-Kirche 2027“ (wie die Weihnachts-Charaktere)
};
