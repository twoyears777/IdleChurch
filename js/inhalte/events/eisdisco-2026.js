// INHALT: Kurz-Event „Eisdisco“ (ab 0.65.0, Wunsch Lukas 08.12.2026: Mini-Event wie die Rave Night, 48 Stunden).
// Vorlage rave-2026.js (gleiche Werte), parallel zum Weihnachts-Event. Nur Werte, keine Logik.
// Texte: texte/event.js → events['eisdisco-2026'], Bilder: assets/events/eisdisco/ (Schnee-Welt von Weihnachten,
// Party-Gebäude und Lichter von Rave, neue Bilder aus Canva 0.65.0). Thema, Namen und Zahlen Vorschlag Claude,
// bestätigt Lukas; Zahlen prüft der Balancing-Chat (docs/BALANCING-PRUEFEN.md).
export default {
  id: 'eisdisco-2026',
  bilder: 'eisdisco',
  // Zeitraum (Lukas: „48h ab morgen 18 Uhr“). Tester sehen es ab testStart, alle sehen den Knopf ab ankuendigungAb.
  testStart: '2026-12-08T22:00:00+01:00', // Lukas: „für mich wie gewohnt ab jetzt zum Ausprobieren“
  ankuendigungAb: '2026-12-08T22:00:00+01:00', // Lukas: Ankündigungsknopf schon jetzt
  start: '2026-12-09T18:00:00+01:00',
  ende: '2026-12-11T18:00:00+01:00',
  ranglisteEnde: '2026-12-11T18:00:00+01:00',
  belohnungBis: '2026-12-18T00:00:00+01:00', // eine Woche abholbar wie bei Rave
  ministries: [
    { id: 'eisflaeche', bildVon: 'jugendgottesdienst' },    // Boxen auf dem Dach
    { id: 'glitzershow', bildVon: 'lobpreis' },             // Glashalle
    { id: 'aufwaermzelt', bildVon: 'pfadfinder' },          // Zelt mit Lagerfeuer
    { id: 'schlittschuhverleih', bildVon: 'bibel' },        // Haus mit Schild
    { id: 'punschbar', bildVon: 'kirchencafe' },            // Café mit Markise
    { id: 'eisaufsicht', bildVon: 'jugendkreis' },          // Scheune mit Tor
  ],
  // Baupreise, Quests, Schlitten und Belohnungen 1:1 wie rave-2026.js (gleiche Länge 48 h)
  bauenKosten: [0, 1.2e5, 1.5e6, 3e7, 4e8, 2.5e9],
  quests: [
    { art: 'stufen', ziel: 50 },
    { art: 'spenden', minuten: 30 },
    { art: 'schlitten', ziel: 2 },
  ],
  questTruhe: { sterneMinuten: 15, sterneMin: 50 },
  // Schlitten (Bild vom Weihnachts-Event): alle abstandSek, bringt Glowsticks = Minuten des Event-Ertrags
  schlitten: { abstandSek: 1200, sterneMinuten: 15, sterneMin: 100 },
  kalender: null,
  countdown: true,
  charaktere: [],
  truhe: null,
  belohnungen: [
    // ab 0.69.0 (Wunsch Lukas 09.12.2026): Segen bleibt; Platz 1–3 zusätzlich je 1× Erzväter (+ Josua, Aaron, Mose für Platz 1)
    { bis: 1, segen: 300, ultra: 0, je: 0, karten: { isaak: 1, jakob: 1, abraham: 1, josua: 1, aaron: 1, mose: 1 } },
    { bis: 2, segen: 250, ultra: 0, je: 0, karten: { isaak: 1, jakob: 1, abraham: 1 } },
    { bis: 3, segen: 200, ultra: 0, je: 0, karten: { isaak: 1, jakob: 1 } },
    { bis: 10, segen: 150, ultra: 0, je: 0 },
    { bis: 50, segen: 100, ultra: 0, je: 0 },
    { bis: null, segen: 50, ultra: 0, je: 0 },
  ],
  abzeichen: false,
};
