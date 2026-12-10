// INHALT: Kurz-Event „Dirt-Kirche“ (ab 0.90.0, Wunsch Lukas 10.12.2026: „alles komplett neu wie das Sketch-Event“, Welt
// aus Klötzchen). 48 Stunden. Vorbild kritzel-2026.js, aber ohne Event-Karten und ohne Event-Charakter (wie Rave).
// Nur Werte, keine Logik. Texte: js/inhalte/texte/events/block-2026.js, Bilder: assets/events/block/ (alle per Skript,
// python3 werkzeuge/block/bauen.py, ohne Canva). Name „Dirt-Kirche“: Entscheidung Lukas; id/Ordner bleiben block.
// Ministry-Namen, Gebäude (bildVon) und alle Zahlen Vorschlag Claude (wie Kritzel/Rave); Zahlen prüft der Balancing-Chat
// (docs/BALANCING-PRUEFEN.md).
// Termin (Lukas 10.12.2026: Dirt zuerst, Kritzel danach): ab 12.12. 18 Uhr, 48 h. Der Server-Schalter 'event:block-2026'
// steht in js/inhalte/schalter.js auf AUS: Ankündigung mit Countdown erst, wenn Lukas ihn umlegt
// ('tester' = nur Tester, die ab testStart schon spielen können; 'an' = alle).
export default {
  id: 'block-2026',
  bilder: 'block',
  testStart: '2026-12-10T12:00:00+01:00',
  // Ankündigung (Knopf mit Countdown) ab sofort – sichtbar wird sie erst, wenn der Schalter an ist (Lukas)
  ankuendigungAb: '2026-12-10T12:00:00+01:00',
  start: '2026-12-12T18:00:00+01:00',
  ende: '2026-12-14T18:00:00+01:00',
  ranglisteEnde: '2026-12-14T18:00:00+01:00',
  belohnungBis: '2026-12-21T00:00:00+01:00', // Rangliste-Belohnung eine Woche abholbar (wie Rave/Kritzel)
  ministries: [
    { id: 'blockgottesdienst', bildVon: 'jugendgottesdienst' }, // Kirche mit Blockturm
    { id: 'pixelband', bildVon: 'lobpreis' },                   // Bühne mit Boxen
    { id: 'baumeistercamp', bildVon: 'pfadfinder' },            // Zelt mit Lagerfeuer
    { id: 'bibelbibliothek', bildVon: 'bibel' },                // Haus aus Bücherregal-Blöcken
    { id: 'kloetzchencafe', bildVon: 'kirchencafe' },           // Café mit Tassen-Schild
    { id: 'werkbankkreis', bildVon: 'jugendkreis' },            // Turm mit Werkbank
  ],
  // Baupreise der Plätze 1–6 in Klötzchen: wie Kritzel/Rave (gleiche 48-h-Kurve)
  bauenKosten: [0, 1.2e5, 1.5e6, 3e7, 4e8, 2.5e9],
  quests: [
    { art: 'stufen', ziel: 50 },
    { art: 'spenden', minuten: 30 },
    { art: 'schlitten', ziel: 2 },
  ],
  questTruhe: { sterneMinuten: 15, sterneMin: 50 },
  // Lore (statt Van/Papierflieger): alle abstandSek, bringt Klötzchen = Minuten des Event-Ertrags (wie Kritzel/Rave)
  schlitten: { abstandSek: 1200, sterneMinuten: 15, sterneMin: 100 },
  kalender: null,
  countdown: true,
  charaktere: [], // kein Event-Charakter (Lukas: keine Event-Karten)
  truhe: null,
  // Rangliste-Belohnungen (Lukas 11.12.2026): Segen wie bei den anderen 48-h-Events, dazu zufällige epische Karten
  // Platz 1: 3, Platz 2: 2, Platz 3: 1 (episch, ab 0.83.0). Keine Charakter-Karten.
  belohnungen: [
    { bis: 1, segen: 300, ultra: 0, episch: 3, je: 0 },
    { bis: 2, segen: 250, ultra: 0, episch: 2, je: 0 },
    { bis: 3, segen: 200, ultra: 0, episch: 1, je: 0 },
    { bis: 10, segen: 150, ultra: 0, je: 0 },
    { bis: 50, segen: 100, ultra: 0, je: 0 },
    { bis: null, segen: 50, ultra: 0, je: 0 },
  ],
  abzeichen: false, // kein Karten-Abzeichen (wie Rave)
};
