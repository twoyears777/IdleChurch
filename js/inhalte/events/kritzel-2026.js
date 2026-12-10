// INHALT: Kurz-Event „Kritzel-Kirche“ (ab 0.83.0, Wunsch Lukas 10.12.2026): 48 Stunden, alles im Strichmännchen-/Skizzen-
// Stil (Bilder per Skript, werkzeuge/kritzel/bauen.py, ohne Canva). Vorlage rave-2026.js: ohne Kalender und Event-Truhe,
// dafür ein Event-Charakter: Kritzel-Kalle (sehr selten, nur während des Events aus den Truhen, js/inhalte/mitarbeiter/kalle.js).
// Nur Werte, keine Logik. Texte: js/inhalte/texte/events/kritzel-2026.js, Bilder: assets/events/kritzel/.
// Ministry-Namen Lukas („erstmal ja“), Gebäude (bildVon) und alle Zahlen Vorschlag Claude (wie Rave); Zahlen prüft der
// Balancing-Chat (docs/BALANCING-PRUEFEN.md).
// Termin (Lukas 10.12.2026): ursprünglich ab 12.12. 18 Uhr; ab 0.88.0 getauscht (Lukas 10.12.2026: Dirt zuerst, Kritzel
// danach) – jetzt ab 15.12. 18 Uhr (24 h nach dem Ende der Dirt-Kirche), 48 h. Der Server-Schalter
// 'event:kritzel-2026' steht in js/inhalte/schalter.js auf AUS: Ankündigung mit Countdown erst, wenn Lukas ihn umlegt
// ('tester' = nur Tester, die ab testStart schon spielen können; 'an' = alle).
export default {
  id: 'kritzel-2026',
  bilder: 'kritzel',
  testStart: '2026-12-10T12:00:00+01:00',
  // Ankündigung (Knopf mit Countdown) ab sofort – sichtbar wird sie erst, wenn der Schalter an ist (Lukas)
  ankuendigungAb: '2026-12-10T12:00:00+01:00',
  start: '2026-12-15T18:00:00+01:00', // ab 0.88.0 (Tausch mit der Dirt-Kirche), vorher 12.12.
  ende: '2026-12-17T18:00:00+01:00',
  ranglisteEnde: '2026-12-17T18:00:00+01:00',
  belohnungBis: '2026-12-24T00:00:00+01:00', // Rangliste-Belohnung eine Woche abholbar (wie Rave)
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
  // Rangliste-Belohnungen (Lukas 10.12.2026): Segen wie bei den anderen 48-h-Events; dazu Platz 1: 3 zufällige epische
  // Karten + 10× Kalle, Platz 2: 1 zufällige epische + 5× Kalle, Platz 3: 5× Kalle. episch = zufällige epische Karten (ab 0.83.0).
  belohnungen: [
    { bis: 1, segen: 300, ultra: 0, episch: 3, je: 0, karten: { kalle: 10 } },
    { bis: 2, segen: 250, ultra: 0, episch: 1, je: 0, karten: { kalle: 5 } },
    { bis: 3, segen: 200, ultra: 0, je: 0, karten: { kalle: 5 } },
    { bis: 10, segen: 150, ultra: 0, je: 0 },
    { bis: 50, segen: 100, ultra: 0, je: 0 },
    { bis: null, segen: 50, ultra: 0, je: 0 },
  ],
  abzeichen: true, // Kalles Karte zeigt „Kritzel-Kirche 2026“ (wie die Weihnachts-Charaktere)
};
