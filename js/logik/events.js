// LOGIK: Events (ab 0.24.0, Wunsch Lukas: Weihnachts-Event als Vorlage für künftige Events).
// Zeitraum, welche Event-Charaktere gerade in den Truhen sind, Event-Truhe im Shop, Rangliste-Staffeln.
// Ein Event ist eine Datei in js/inhalte/events/. Kein HTML, keine Texte, keine Farben.
import { EVENTS, eventFuer } from '../inhalte/events/index.js';
import { schalterAn, eventSchalter } from './schalter.js';

export function zeitMs(text) {
  const ms = Date.parse(text);
  return Number.isFinite(ms) ? ms : 0;
}

// ab 0.47.0 (Wunsch Lukas): Tester-Konten (Server-Tabelle idlechurch_tester) sehen den Event-Lauf schon ab event.testStart
// (Testphase). Nur der Event-Lauf startet früher: Event-Truhe im Shop, Event-Charaktere in Truhen, Rangliste und Geschenke
// fürs Hauptspiel gelten erst ab dem echten Start (nichts Dauerhaftes vorab). Gesetzt von js/start.js (gemerkte Server-Antwort).
let tester = false;
export function testerSetzen(an) { tester = an === true; }
export function istTester() { return tester; }

// Start für diesen Spieler: Tester ab testStart (falls früher als start), alle anderen ab start
export function eventStartMs(event, alsTester = tester) {
  const start = zeitMs(event.start);
  const test = alsTester && event.testStart ? zeitMs(event.testStart) : 0;
  return test > 0 ? Math.min(start, test) : start;
}

// Läuft das Event gerade? (Start ≤ jetzt < Ende). alsTester = false: echter Start für alle (Truhen, Shop, Rangliste)
// ab 0.79.0: Schalter 'event:<id>' auf dem Server aus → Event läuft nicht (Notfall, Wunsch Lukas)
export function eventLaeuft(event, jetzt = Date.now(), alsTester = tester) {
  return !!event && schalterAn(eventSchalter(event.id)) && jetzt >= eventStartMs(event, alsTester) && jetzt < zeitMs(event.ende);
}

// Testphase: Event läuft nur für Tester (vor dem echten Start)
export function inTestphase(event, jetzt = Date.now(), alsTester = tester) {
  return eventLaeuft(event, jetzt, alsTester) && !eventLaeuft(event, jetzt, false);
}

// Das laufende Event oder null (das erste passende); für Tester auch in der Testphase
export function aktuellesEvent(jetzt = Date.now(), events = EVENTS) {
  return events.find((e) => eventLaeuft(e, jetzt)) || null;
}
// ab 0.50.0 (Wunsch Lukas: Rave Night parallel zu Weihnachten): alle laufenden Events (je ein Event-Knopf)
export function laufendeEvents(jetzt = Date.now(), events = EVENTS) {
  return events.filter((e) => eventLaeuft(e, jetzt));
}
// ab 0.50.0 (Wunsch Lukas): angekündigte Events – Knopf schon ab event.ankuendigungAb, aber das Event läuft noch nicht
export function angekuendigteEvents(jetzt = Date.now(), events = EVENTS) {
  return events.filter((e) => e.ankuendigungAb && schalterAn(eventSchalter(e.id)) && jetzt >= zeitMs(e.ankuendigungAb) && jetzt < eventStartMs(e) && !eventLaeuft(e, jetzt));
}
// Das laufende Event mit dieser id oder null (Event-Lauf: welches Event der Spieler betreten hat)
export function laufendesEvent(id, jetzt = Date.now(), events = EVENTS) {
  return laufendeEvents(jetzt, events).find((e) => e.id === id) || null;
}

// Event-Charaktere (event: '<id>') kommen nur, solange ihr Event läuft, aus Truhen/Korb/Prestige/Daniel (Wunsch Lukas).
// Gefundene behalten sie in der Sammlung. Charaktere ohne event: immer.
export function imTopf(c, jetzt = Date.now()) {
  if (c?.schalter && !schalterAn(c.schalter)) return false; // ab 1.0.0: Jahwe/Heiliger Geist erst mit Schalter 'dreieinigkeit'
  return !c?.event || eventLaeuft(eventFuer(c.event), jetzt, false); // ab 0.47.0: nicht in der Testphase
}

// Event eines Charakters (für das Abzeichen „Weihnachten 2026“), sonst null
export function eventVonCharakter(c) {
  return c?.event ? eventFuer(c.event) : null;
}

// Event-Truhe im Shop (nur während des Events) oder null
export function eventTruhe(jetzt = Date.now()) {
  return EVENTS.find((e) => e.truhe && eventLaeuft(e, jetzt, false))?.truhe || null; // ab 0.47.0: nicht in der Testphase
}

// Rangliste: Sterne zählen bis ranglisteEnde; danach abholbar bis belohnungBis (ab 0.35.2, Lukas: bis 31.12.; ohne Angabe bis ende)
export function ranglisteOffen(event, jetzt = Date.now()) {
  return eventLaeuft(event, jetzt, false) && jetzt < zeitMs(event.ranglisteEnde); // ab 0.47.0: nicht in der Testphase
}
export function belohnungZeit(event, jetzt = Date.now()) {
  return !!event && jetzt >= zeitMs(event.ranglisteEnde) && jetzt < zeitMs(event.belohnungBis || event.ende);
}

// Staffel für einen Platz (1 = Bester). Ohne Platz (null) keine Belohnung.
// ab 0.35.2: Darf der Event-Stand (Sterne, Event-Ministries, Türchen) gelöscht werden? Erst wenn das Event-Ende
// mindestens `behaltenTage` vorbei ist – nie vor dem Start und nicht direkt nach dem Ende. Vorher wurde gelöscht, sobald
// das Event nicht lief: Eine falsch gestellte Uhr (z. B. auf den 26.12. vorgestellt) löschte den Stand endgültig.
export function eventStandLoeschbar(event, jetzt = Date.now(), behaltenTage = 7) {
  if (!event) return false;
  const ende = zeitMs(event.ende);
  return ende > 0 && jetzt >= ende + Math.max(0, behaltenTage) * 86400000;
}

export function staffelFuer(event, platz) {
  if (!event || !(platz >= 1)) return null;
  return event.belohnungen.find((b) => b.bis === null || platz <= b.bis) || null;
}
