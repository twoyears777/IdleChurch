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

// Rangliste: Sterne zählen bis ranglisteEnde; danach abholbar bis belohnungBis (ab 0.35.2, Lukas: bis 31.12.; ohne Angabe bis ende)
export function ranglisteOffen(event, jetzt = Date.now()) {
  return eventLaeuft(event, jetzt) && jetzt < zeitMs(event.ranglisteEnde);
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
