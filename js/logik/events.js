// LOGIK: Events (ab 0.24.0, Wunsch Lukas: Weihnachts-Event als Vorlage für künftige Events).
// Zeitraum, welche Event-Charaktere gerade in den Truhen sind, Event-Truhe im Shop, Rangliste-Staffeln.
// Ein Event ist eine Datei in js/inhalte/events/. Kein HTML, keine Texte, keine Farben.
import { EVENTS, eventFuer } from '../inhalte/events/index.js';

export function zeitMs(text) {
  const ms = Date.parse(text);
  return Number.isFinite(ms) ? ms : 0;
}

// Läuft das Event gerade? (Start ≤ jetzt < Ende)
export function eventLaeuft(event, jetzt = Date.now()) {
  return !!event && jetzt >= zeitMs(event.start) && jetzt < zeitMs(event.ende);
}

// Das laufende Event oder null (höchstens eins gleichzeitig: das erste passende)
export function aktuellesEvent(jetzt = Date.now(), events = EVENTS) {
  return events.find((e) => eventLaeuft(e, jetzt)) || null;
}

// Event-Charaktere (event: '<id>') kommen nur, solange ihr Event läuft, aus Truhen/Korb/Prestige/Daniel (Wunsch Lukas).
// Gefundene behalten sie in der Sammlung. Charaktere ohne event: immer.
export function imTopf(c, jetzt = Date.now()) {
  return !c?.event || eventLaeuft(eventFuer(c.event), jetzt);
}

// Event eines Charakters (für das Abzeichen „Weihnachten 2026“), sonst null
export function eventVonCharakter(c) {
  return c?.event ? eventFuer(c.event) : null;
}

// Event-Truhe im Shop (nur während des Events) oder null
export function eventTruhe(jetzt = Date.now()) {
  return aktuellesEvent(jetzt)?.truhe || null;
}

// Rangliste: Sterne zählen bis ranglisteEnde; danach abholbar bis ende
export function ranglisteOffen(event, jetzt = Date.now()) {
  return eventLaeuft(event, jetzt) && jetzt < zeitMs(event.ranglisteEnde);
}
export function belohnungZeit(event, jetzt = Date.now()) {
  return !!event && jetzt >= zeitMs(event.ranglisteEnde) && jetzt < zeitMs(event.ende);
}

// Staffel für einen Platz (1 = Bester). Ohne Platz (null) keine Belohnung.
export function staffelFuer(event, platz) {
  if (!event || !(platz >= 1)) return null;
  return event.belohnungen.find((b) => b.bis === null || platz <= b.bis) || null;
}
