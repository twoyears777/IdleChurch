// INHALT: Werte für den Match-Multiplayer (ab 1.26.0, Go Lukas 27.12.2026). Nur Werte. Alles Vorschlag Claude, geprüft mit werkzeuge/match/netz/netztest.mjs.
// Regeln der Runde stehen in js/inhalte/match.js und gelten genauso gegen Bots.
export const MATCH_NETZ = {
  codeZeichen: 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', codeLang: 6, // ohne I, O, 0 und 1: die verwechselt man beim Vorlesen
  nameLang: 10,
  anlaufSek: 3,          // 3, 2, 1 vor jeder Runde
  bots: 0.4,             // Können der Bots auf freien Plätzen und als Vertretung (0…1)
  bildAlle: 1,           // jeden so vielten Rechenschritt geht der Stand an alle
  vorausTicks: 45,       // so weit im Voraus nimmt der Server Eingaben an
  vorratTicks: 1, knappAnteil: 0.08, // Uhr des Handys: So viele Schritte zu früh sollen die knappsten 6 % der Eingaben noch da sein
  haltenTicks: 8,        // fehlt eine Eingabe, läuft die Figur so viele Schritte weiter
  nachholTicks: 20,      // so viel zu spät darf ein Schuss ankommen und zählt trotzdem noch
  stummTicks: 45,        // so lange still, dann übernimmt ein Bot
  vertretungMs: 1000,    // Verbindung so lange weg, dann übernimmt ein Bot
  startFehltMs: 90e3,    // wer beim Start länger weg ist, dessen Platz bekommt ein Bot ganz
  platzHaltenMs: 5 * 60e3, // im Wartebereich bleibt ein Platz so lange frei (Link verschicken heißt: kurz in eine andere App)
  leerMs: 8 * 60e3, leerRundeMs: 20e3, wartenMs: 20 * 60e3, rundeMs: 200e3, // ab wann der Server einen Raum zumacht
  nachrichtenJeSek: 150, laengeMax: 256,
  zu: { ende: 4000, version: 4001, kaputt: 4002, ersetzt: 4003, voll: 4005, fehlt: 4006, zuViel: 4008, stumm: 4009 }, // warum der Server auflegt
  pingMs: 2000, stilleMs: 2500, neuVersuchMs: [300, 800, 1500, 2500, 4000], aufgebenMs: 60e3, // Handy: so lange kein Wort vom Server, dann neu verbinden
  aufbauMs: 8000,        // so lange darf das Verbinden selbst dauern (Browser bremsen neue Versuche nach einem Abriss um bis zu 5 s)
  stilleRaumMs: 7000,    // dasselbe im Wartebereich, da kommt nur alle 2 s etwas
  stehtMs: 700,          // so lange kein Bild in der Runde: Deine Figur bleibt stehen, bis die Verbindung wieder da ist
  langsamMs: 180,        // ab hier steht „Schlechtes Netz“ da
};
