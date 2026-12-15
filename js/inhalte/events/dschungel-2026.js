// INHALT: Kurz-Event „Dschungel-Kirche“ (ab 1.5.0, Wunsch Lukas 15.12.2026: „nächstes Event im altbewährten Stil, Dschungel-
// Thema, schöne Canva-Assets, Animationen, richtig Dschungel-Vibes“). Vorlage eisdisco-2026.js (gleiche 48-h-Werte), nur Werte.
// Texte: js/inhalte/texte/events/dschungel-2026.js, Bilder: assets/events/dschungel/ (Canva 1.5.0, werkzeuge/dschungel.py).
// Name, Zeitraum, Safari-Jeep und Belohnungsart Lukas (Auswahl 15.12.2026); Ministry-Namen, Gebäude und Zahlen Vorschlag
// Claude; Zahlen prüft der Balancing-Chat (docs/BALANCING-PRUEFEN.md).
// Schalter 'event:dschungel-2026' steht in js/inhalte/schalter.js auf AUS: Ankündigung erst, wenn Lukas ihn umlegt.
export default {
  id: 'dschungel-2026',
  bilder: 'dschungel',
  testStart: '2026-12-15T12:00:00+01:00', // Tester (Lukas) ab sofort zum Ausprobieren
  ankuendigungAb: '2026-12-17T18:00:00+01:00', // Ankündigungsknopf erst nach dem Ende der Kritzel-Kirche
  start: '2026-12-18T18:00:00+01:00',
  ende: '2026-12-20T18:00:00+01:00',
  ranglisteEnde: '2026-12-20T18:00:00+01:00',
  belohnungBis: '2026-12-27T00:00:00+01:00', // eine Woche abholbar wie bei den anderen 48-h-Events
  ministries: [
    { id: 'baumhauskapelle', bildVon: 'jugendgottesdienst' }, // Baumhaus mit Kreuz und Leiter
    { id: 'trommelkreis', bildVon: 'lobpreis' },              // Bambus-Bühne mit Trommeln und Fackeln
    { id: 'safaricamp', bildVon: 'pfadfinder' },              // Zelt mit Lagerfeuer
    { id: 'expeditionshuette', bildVon: 'bibel' },            // Pfahlhütte mit Schild, Büchern und Karte
    { id: 'kokosbar', bildVon: 'kirchencafe' },               // Strohhütte mit Kokosdrinks
    { id: 'wasserfalltaufe', bildVon: 'jugendkreis' },        // Wasserfall mit Tauf-Steg
  ],
  // Baupreise, Quests, Jeep und Truhe 1:1 wie eisdisco-2026.js / rave-2026.js (gleiche Länge 48 h)
  bauenKosten: [0, 1.2e5, 1.5e6, 3e7, 4e8, 2.5e9],
  quests: [
    { art: 'stufen', ziel: 50 },
    { art: 'spenden', minuten: 30 },
    { art: 'schlitten', ziel: 2 },
  ],
  questTruhe: { sterneMinuten: 15, sterneMin: 50 },
  // Safari-Jeep (statt Equipment-Van): alle abstandSek, bringt Bananen = Minuten des Event-Ertrags
  schlitten: { abstandSek: 1200, sterneMinuten: 15, sterneMin: 100 },
  kalender: null,
  countdown: true,
  charaktere: [],
  truhe: null,
  // Rangliste (Lukas 15.12.2026: „Segen + epische Karten“ wie Dirt-Kirche): Platz 1–3 je 3/2/1 zufällige epische Karten
  belohnungen: [
    { bis: 1, segen: 300, ultra: 0, episch: 3, je: 0 },
    { bis: 2, segen: 250, ultra: 0, episch: 2, je: 0 },
    { bis: 3, segen: 200, ultra: 0, episch: 1, je: 0 },
    { bis: 10, segen: 150, ultra: 0, je: 0 },
    { bis: 50, segen: 100, ultra: 0, je: 0 },
    { bis: null, segen: 50, ultra: 0, je: 0 },
  ],
  abzeichen: false,
};
