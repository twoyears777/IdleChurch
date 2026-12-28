// INHALT: Werte für den Match-Multiplayer (ab 1.26.0, Go Lukas 27.12.2026). Nur Werte. Alles Vorschlag Claude, geprüft mit werkzeuge/match/netz/netztest.mjs.
// Regeln der Runde stehen in js/inhalte/match.js und gelten genauso gegen Bots.
export const MATCH_NETZ = {
  server: 'https://match.idlechurch.de', // Spielserver bei Cloudflare (server/match). Steht auch in der Content-Security-Policy von index.html und server/match/bauen.mjs
  seiten: ['https://idlechurch.de', 'https://www.idlechurch.de', 'https://idlechurch.pages.dev', 'https://twoyears777.github.io'], // von hier darf man mitspielen, dazu von der eigenen Seite des Servers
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
  startFehltMs: 90000,   // 1,5 min: wer beim Start länger weg ist, dessen Platz bekommt ein Bot ganz
  platzHaltenMs: 300000, // 5 min: im Wartebereich bleibt ein Platz so lange frei (Link verschicken heißt: kurz in eine andere App)
  stummRaumMs: 7000,     // im Wartebereich so lange kein Ping (Handy gesperrt, andere App, Leitung noch offen): „gerade weg“, der Nächste darf starten
  platzNehmenMs: 60000,  // Raum voll und es klopft einer: Wer so lange weg ist, gibt seinen Platz ab (vor 1.29.0 schon nach 5 s: Da flog raus, wer gerade den Link verschickt hat)
  platzGleichMs: 5000,   // dasselbe, wenn der Neue genauso heißt: meistens derselbe, der den Link in einem zweiten Browser öffnet
  leerMs: 480000, leerRundeMs: 20000, wartenMs: 1200000, rundeMs: 200000, // 8 min keiner da, 20 s keiner in der Runde, 20 min nur gewartet, 200 s Runde: ab wann der Server Schluss macht
  nachrichtenJeSek: 150, texteJeSek: 20, laengeMax: 256, // Text = alles außer den Eingaben der Runde: Ping, Figur, Name, Start
  zu: { ende: 4000, version: 4001, kaputt: 4002, ersetzt: 4003, voll: 4005, fehlt: 4006, zuViel: 4008, stumm: 4009, wechsel: 4010, gleich: 4011 }, // warum der Server auflegt. wechsel = der Raum startet kurz neu, gleich = er spielt seine Runde noch mit dem alten Stand zu Ende (ab 1.30.0)
  pingMs: 2000, stilleMs: 2500, neuVersuchMs: [300, 800, 1500, 2500, 4000], aufgebenMs: 60000, gleichMs: 4000, // Handy: so lange kein Wort vom Server, dann neu verbinden
  aufbauMs: 8000,        // so lange darf das Verbinden selbst dauern (Browser bremsen neue Versuche nach einem Abriss um bis zu 5 s)
  stilleRaumMs: 7000,    // dasselbe im Wartebereich, da kommt nur alle 2 s etwas
  stehtMs: 700,          // so lange kein Bild in der Runde: Deine Figur bleibt stehen, bis die Verbindung wieder da ist
  langsamMs: 180,        // ab hier steht „Schlechtes Netz“ da
};
