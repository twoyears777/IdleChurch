// LOGIK: Event-Zeiten aus dem Admin-Panel (ab 0.81.0, Wunsch Lukas: Events im Panel verschieben).
// Der Server (RPC idlechurch_eventzeiten_lesen) liefert nur Events, deren Zeiten im Panel geändert wurden:
//   { '<id>': { start, ende, ranglisteEnde, belohnungBis, testStart, ankuendigungAb } } (ISO-Zeiten oder null)
// Gilt nur bei Schalter 'eventzeiten' an; sonst (oder ohne Server-Stand) die Zeiten aus js/inhalte/events/.
// Die Event-Objekte werden direkt angepasst (alle Stellen lesen dieselben Objekte), die Code-Zeiten bleiben gemerkt.
// Kein HTML, kein Netz.
import { EVENTS } from '../inhalte/events/index.js';

const FELDER = ['start', 'ende', 'ranglisteEnde', 'belohnungBis', 'testStart', 'ankuendigungAb'];
const PFLICHT = ['start', 'ende', 'ranglisteEnde', 'belohnungBis'];
const original = new Map(); // id → Zeiten aus dem Code

function merken(e) {
  if (original.has(e.id)) return;
  const o = {};
  for (const f of FELDER) if (f in e) o[f] = e[f];
  original.set(e.id, o);
}

function zuruecksetzen(e) {
  const o = original.get(e.id);
  if (!o) return;
  for (const f of FELDER) { if (f in o) e[f] = o[f]; else delete e[f]; }
}

const gueltig = (t) => typeof t === 'string' && t.length <= 40 && Number.isFinite(Date.parse(t));

// roh = Server-Antwort (oder gemerkter Stand), an = Schalter 'eventzeiten'. Rückgabe: ids mit Server-Zeiten
export function eventZeitenSetzen(roh, an, events = EVENTS) {
  const geaendert = [];
  for (const e of events) {
    if (e.kalender) continue; // ab 0.91.0: Event aus dem Admin-Kalender – Zeiten kommen schon vom Server (js/logik/serverevents.js)
    merken(e);
    zuruecksetzen(e);
    const z = an && roh && typeof roh === 'object' && !Array.isArray(roh) ? roh[e.id] : null;
    if (!z || typeof z !== 'object' || !PFLICHT.every((f) => gueltig(z[f]))) continue;
    for (const f of PFLICHT) e[f] = z[f];
    for (const f of ['testStart', 'ankuendigungAb']) { if (gueltig(z[f])) e[f] = z[f]; else delete e[f]; }
    geaendert.push(e.id);
  }
  return geaendert;
}
