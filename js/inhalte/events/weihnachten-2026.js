// INHALT: Weihnachts-Event „Stern über Bethlehem“ (ab 0.24.0, Wunsch Lukas 01.12.2026). Nur Werte, keine Logik.
// Ein Event = diese eine Datei (Vorlage für künftige Events, z. B. Ostern): kopieren, id ändern, Werte anpassen,
// in js/inhalte/events/index.js eintragen, Texte in texte.js → events.<id>, Bilder in assets/events/<bilder>/.
// Alle Werte Vorschlag Claude, Plan von Lukas bestätigt (01.12.2026); Zahlen prüft der Balancing-Chat (docs/BALANCING-PRUEFEN.md).
export default {
  id: 'weihnachten-2026',
  bilder: 'weihnachten',             // Ordner assets/events/weihnachten/ (Event-Schalter in design/assets.js)
  // Zeitraum (Europe/Berlin, als feste Uhrzeit mit Zeitzone): ab Release sichtbar, Ende = Knopf und Lauf verschwinden.
  start: '2026-12-01T00:00:00+01:00',
  // testStart: '…' (ab 0.47.0, optional): Tester-Konten (Server-Tabelle idlechurch_tester) sehen den Event-Lauf schon ab hier.
  ende: '2026-12-25T18:00:00+01:00',
  ranglisteEnde: '2026-12-24T18:00:00+01:00', // Auswertung (Lukas: 18:00, danach zählt nichts mehr)
  belohnungBis: '2027-01-01T00:00:00+01:00',  // ab 0.35.2 (Lukas): Rangliste-Belohnung bis einschließlich 31.12. abholbar
  // Ministries des Event-Laufs (Platz 1 unten). bildVon = vorhandenes Gebäude, das mit Schnee-Overlay wiederverwendet wird
  // (spart Canva-Guthaben). Kosten/Ertrag/Dauer kommen wie im Spiel aus js/inhalte/plaetze.js (Platz 1–7).
  ministries: [
    { id: 'krippenspiel', bildVon: 'kinderkirche' },       // Lukas
    { id: 'christvesper', bildVon: 'orgel' },              // Lukas
    { id: 'adventsbasar', bildVon: 'senioren' },           // Lukas
    { id: 'sternsinger', bildVon: 'jungschar' },           // Lukas
    { id: 'plaetzchenbacken', bildVon: 'krabbelgruppe' },  // Vorschlag Claude, bestätigt Lukas
    { id: 'adventsfenster', bildVon: 'jugendkreis' },      // „Lebendiger Adventskalender“, Vorschlag Claude, bestätigt Lukas
    { id: 'krippenausstellung', bildVon: 'bibel' },        // Vorschlag Claude, bestätigt Lukas
  ],
  // Baupreise der Plätze 1–7 in Sternen (ab 0.24.1, Wunsch Lukas: alle Plätze von Anfang an baubar, aber so teuer, dass man
  // sie über die 24 Tage nach und nach freischaltet). Stufen und AUTO wie im Spiel. Werte per werkzeuge/event-simulation.mjs
  // (Viel-Spieler: P2 Tag 1,6 · P3 3,6 · P4 7 · P5 9 · P6 14 · P7 19; Wenig-Spieler: P2 2,5 · P3 6 · P4 8 · P5 10 · P6 13 · P7 15,5).
  bauenKosten: [0, 8.3e6, 4.8e7, 2.7e8, 1.1e9, 1.6e10, 1.4e11],
  // Quests: wie im Spiel 3 gleichzeitig, Belohnung = Geschenk-Truhe mit Sternen (Minuten des Event-Ertrags, mind. sterneMin)
  // Ab 0.25.0 (Wunsch Lukas): dieselben Aufgaben wie im Hauptspiel (js/inhalte/quests.js), mit Zielen wie dort; ohne Ministry bauen/AUTO,
  // Segen und Karten-Level. Ziele Vorschlag Claude (aus dem Hauptspiel übernommen). Der Schlitten kommt alle 30 min (2 = knapp eine Stunde),
  // das Türchen 1× am Tag (Ziel 1: ein Türchen, auch ein nachgeholtes; die Quest-Geschenke zählen nicht mit).
  quests: [
    { art: 'stufen', ziel: 50 },         // „Baue Ministries aus“
    { art: 'spenden', minuten: 30 },     // „Sammle Sterne“
    { art: 'schlitten', ziel: 2 },       // „Leere den Schlitten“
    { art: 'geschenke', ziel: 1 },       // „Öffne Geschenke“ (Adventskalender-Türchen)
  ],
  questTruhe: { sterneMinuten: 15, sterneMin: 50 },
  // Geschenke-Schlitten (Nachbau Bibel-Karren): alle abstandSek, bringt Sterne = Minuten des Event-Ertrags (mind. sterneMin)
  schlitten: { abstandSek: 1800, sterneMinuten: 20, sterneMin: 100 },
  // Adventskalender: Türchen n geht ab dem n. Dezember (Gerätezeit) auf. Verpasste nachholen kostet nachholenMinuten Event-Ertrag.
  // Inhalt je Türchen: sterne (Minuten Event-Ertrag), segen (normales Spiel), karte (Event-Charakter fürs normale Spiel).
  kalender: {
    monat: 12, nachholenMinuten: 30, nachholenMin: 200,
    tuerchen: [
      { sterne: 30 }, { segen: 3 }, { sterne: 30 }, { karte: 'hirte' }, { sterne: 45 }, { segen: 5 },
      { sterne: 45 }, { karte: 'hirte' }, { sterne: 60 }, { segen: 5 }, { karte: 'josef' }, { sterne: 60 },
      { segen: 8 }, { sterne: 75 }, { karte: 'hirte' }, { sterne: 75 }, { segen: 8 }, { karte: 'josef' },
      { sterne: 90 }, { segen: 10 }, { sterne: 90 }, { karte: 'gabriel' }, { sterne: 120 },
      { karte: 'gabriel', segen: 50 }, // Türchen 24: etwas Besonderes
    ],
  },
  // Event-Charaktere (normales Spiel): während des Events in ALLEN Truhen nach ihrer Seltenheit, danach nicht mehr.
  charaktere: ['josef', 'hirte', 'gabriel'],
  // Weihnachts-Truhe im Shop (nur während des Events): wie die Silbertruhe, 50 Segen, je Karte eventChance auf einen
  // Event-Charakter (verteilt nach eventGewichte).
  truhe: { id: 'weihnachten', preisSegen: 50, karten: 15, spendenChance: 0.5, spendenMinuten: 40, selteneChance: 0.2, sehrSelteneChance: 0.07, ultraSelteneChance: 0.02,
    eventChance: 0.4, eventGewichte: { hirte: 0.6, josef: 0.3, gabriel: 0.1 } },
  // Rangliste-Belohnungen (ab ranglisteEnde bis belohnungBis im normalen Spiel abholbar, nur eingeloggt).
  // bis = schlechtester Platz der Staffel; null = alle Teilnehmer. ultra = ultra seltene Karten (zufällig), je = Karten je Event-Charakter.
  belohnungen: [
    { bis: 1, segen: 1500, ultra: 2, je: 15 },
    { bis: 3, segen: 1000, ultra: 1, je: 10 },
    { bis: 10, segen: 600, ultra: 1, je: 6 },
    { bis: 50, segen: 300, ultra: 0, je: 4 },
    { bis: null, segen: 100, ultra: 0, je: 2 },
  ],
  abzeichen: true, // Karten der Event-Charaktere tragen dauerhaft das Abzeichen (Text in texte.js → events.<id>.abzeichen)
};
