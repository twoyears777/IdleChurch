// INHALT: Koop-Multiplayer (ab 0.88.0, Wunsch Lukas 10.12.2026). Nur Werte, keine Logik.
// Server-Gegenstück: werkzeuge/sql/supabase-0.88.0-koop.sql – kostenFaktor, zielPlatz/zielStufe, wartezeitStunden und die
// Platz-Werte (js/inhalte/plaetze.js) stehen dort noch einmal; tests/koop.test.mjs vergleicht sie. Änderung = beide Stellen.
//  kostenFaktor       Bau- und Stufenpreise × diesen Wert (Vorschlag Claude: 1 = normale Preise → Sieg nach ca. 36 h ohne
//                     Charaktere, `npm run sim:koop`; 0,3 ≈ 10 h, 0,05 ≈ 1 h)
//  zielPlatz/zielStufe  Sieg: Ministry auf diesem Platz erreicht diese Stufe (Lukas: „7. Ministry auf Stufe 10“)
//  charaktereJeSpieler  so viele Charaktere bringt jeder mit (Lukas: 2; alle 4 wirken für beide)
//  wartezeitStunden   nach dem Ende einer Partie (Sieg/Aufgeben) bis zur nächsten (Lukas: 1 h)
//  belohnung          je Spieler beim Sieg (Lukas: 1 Pack + 50 Segen); booster = id aus js/inhalte/booster.js (Annahme Claude: „danke“)
//  abgleichSek        so oft fragt das Handy den gemeinsamen Stand ab, solange keine Live-Verbindung steht (bis 0.90.x 15 s;
//                     ab 0.91.0 2 s, Wunsch Lukas „Latenz ist eine Qual“, Wert Vorschlag Claude)
//  abgleichLiveSek    mit Live-Verbindung (Supabase Realtime, ab 0.91.0) meldet der Server jede Änderung selbst; trotzdem
//                     zur Sicherheit so oft abfragen (Vorschlag Claude)
//  liveNeuSek         nach so vielen Sekunden neu verbinden, wenn die Live-Verbindung abbricht (Vorschlag Claude)
//  chatMaxZeichen/chatAnzahl  Koop-Chat (ab 0.91.0): Länge einer Nachricht, so viele bleiben gespeichert (Server-Gegenstück
//                     werkzeuge/sql/supabase-0.91.0-koop-live.sql, Test vergleicht; Lukas: „letzte 30“, 120 Vorschlag Claude)
//  chatBlaseSek       so lange steht eine neue Nachricht des Partners als Sprechblase oben (Vorschlag Claude)
//  maxKaufAnzahl      höchstens so viele Stufen auf einmal (Server-Grenze)
//  ranglisteAnzahl    Einträge der Koop-Rangliste
//  karteNeu           neue Partien laufen auf dieser Karte (ab 0.96.0: 2). Laufende Partien behalten ihre Karte
//                     (Spalte `karte` auf dem Server; Karte 1 = alte Werte aus js/inhalte/plaetze.js × kostenFaktor)
export const KOOP = {
  kostenFaktor: 1,
  zielPlatz: 7,
  zielStufe: 10,
  charaktereJeSpieler: 2,
  wartezeitStunden: 1,
  belohnung: { segen: 50, booster: 'danke' },
  abgleichSek: 2,
  abgleichLiveSek: 15,
  liveNeuSek: 5,
  chatMaxZeichen: 120,
  chatAnzahl: 30,
  chatBlaseSek: 5,
  maxKaufAnzahl: 1000,
  ranglisteAnzahl: 50,
  // ab 0.97.0 (Wunsch Lukas 12.12.2026): Koop-Wochenrangliste (Mo 00:00 – So 24:00), Belohnung je Spieler nach Platz – jeder im
  // Team bekommt die volle Belohnung, je Woche nur den besten Platz. Platz 1–3 Lukas, Segen Platz 4–10 Vorschlag Claude (Auswahl Lukas).
  // silber = geschenkte Silbertruhen (wie Meilenstein-Truhen), episch = zufällige epische Karten (wie Event-Ranglisten)
  wochenBelohnungen: [
    { bis: 1, segen: 250, silber: 3, episch: 1 },
    { bis: 2, segen: 200, silber: 1, episch: 1 },
    { bis: 3, segen: 150, silber: 0, episch: 1 },
    { bis: 4, segen: 125, silber: 0, episch: 0 },
    { bis: 5, segen: 110, silber: 0, episch: 0 },
    { bis: 6, segen: 100, silber: 0, episch: 0 },
    { bis: 7, segen: 90, silber: 0, episch: 0 },
    { bis: 8, segen: 75, silber: 0, episch: 0 },
    { bis: 9, segen: 60, silber: 0, episch: 0 },
    { bis: 10, segen: 50, silber: 0, episch: 0 },
  ],
  karteNeu: 2,
};

// Koop-Karte 2 (ab 0.96.0, Wunsch Lukas 12.12.2026: „möglichst gut balancte Map, extreme Vielspieler in 4 h“, Zeit wird
// gemessen, Rangliste = schnellster Run). Feste 7 Gebäude, neutral (Lukas: Ministry-Charaktere wirkungslos, keine
// Sonder-Faktoren einzelner Ministries). Namen in js/inhalte/texte/koop.js (TEXTE.koop.gebaeude), Bilder der alten Ministries.
// Server-Gegenstück: werkzeuge/sql/supabase-0.96.0-koop-karte2.sql (KOOP2_WERTE_START), tests/koop.test.mjs vergleicht.
//  ministries   Bild-ids von Platz 1 bis 7 (fest, Lukas: „feste 7, alte Bilder“)
//  charakterWirkung  Charakter-Bonus auf Karte 2 hoch diesen Wert (Vorschlag Claude: 0,2; die 4 stärksten Charaktere
//               Lv. 10 ×36 → ×2,05, Lv. 30 ×119 → ×2,6, Lv. 1 ×7,8 → ×1,5), damit die Bestzeit nicht nur vom Charakter-Level abhängt
//  plaetze      Werte je Platz wie js/inhalte/plaetze.js (Dauer ohne ×1,1; Werte Vorschlag Claude aus `npm run sim:koop`)
export const KOOP_KARTE2 = {
  charakterWirkung: 0.2,
  ministries: ['bibel', 'orgel', 'jugendkreis', 'lobpreis', 'kinderkirche', 'kirchenchor', 'jugendgottesdienst'],
  plaetze: [
    { freischaltKosten: 0, basisKosten: 4, kostenFaktor: 1.07, basisErtrag: 1, durchlaufSek: 2, automatisierenKosten: 0 },
    { freischaltKosten: 3700, basisKosten: 3700, kostenFaktor: 1.123, basisErtrag: 12, durchlaufSek: 4, automatisierenKosten: 0 },
    { freischaltKosten: 90000, basisKosten: 90000, kostenFaktor: 1.147, basisErtrag: 160, durchlaufSek: 8, automatisierenKosten: 0 },
    { freischaltKosten: 680000, basisKosten: 680000, kostenFaktor: 1.14, basisErtrag: 2500, durchlaufSek: 15, automatisierenKosten: 0 },
    { freischaltKosten: 2800000, basisKosten: 2800000, kostenFaktor: 1.133, basisErtrag: 46000, durchlaufSek: 29, automatisierenKosten: 0 },
    { freischaltKosten: 270000000, basisKosten: 270000000, kostenFaktor: 1.127, basisErtrag: 930000, durchlaufSek: 52, automatisierenKosten: 0 },
    { freischaltKosten: 2200000000, basisKosten: 2200000000, kostenFaktor: 1.12, basisErtrag: 20000000, durchlaufSek: 90, automatisierenKosten: 0 },
  ],
};
