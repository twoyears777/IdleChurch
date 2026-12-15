// LOGIK: Fenster „Neuer Charakter – zeitlich begrenzt“ (ab 1.4.2, Wunsch Lukas 15.12.2026: schöne, genretypische Meldung,
// die vor allem den begrenzt verfügbaren Event-Charakter vorstellt). Welche Meldung: TEXTE.charakterMeldung (id, charakter).
// Fällig nur, solange das Event des Charakters für alle läuft (nicht in der Testphase) – danach sieht sie niemand mehr.
// Kein HTML, keine Texte, keine Farben.
import { ALLE_CHARAKTERE } from '../inhalte/mitarbeiter/index.js';
import { eventFuer } from '../inhalte/events/index.js';
import { eventLaeuft, zeitMs } from './events.js';

// → { charakter, event, endeMs } oder null (keine Meldung, Charakter unbekannt/ohne Event, Event läuft nicht)
export function charakterMeldungFaellig(meldung, jetzt = Date.now()) {
  if (!meldung?.id || !meldung.charakter) return null;
  const charakter = ALLE_CHARAKTERE.find((c) => c.id === meldung.charakter);
  const event = charakter?.event ? eventFuer(charakter.event) : null;
  if (!event || !eventLaeuft(event, jetzt, false)) return null;
  return { charakter, event, endeMs: zeitMs(event.ende) };
}
