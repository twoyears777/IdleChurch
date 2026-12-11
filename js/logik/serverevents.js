// LOGIK: Events aus dem Admin-Kalender (ab 0.91.0, Wunsch Lukas 10.12.2026: Events im Panel aus Vorlagen anlegen, Belohnungen einstellen).
// Der Server (RPC idlechurch_events_lesen) liefert [{ id, vorlage, start, ende, ranglisteEnde, belohnungBis, testStart, ankuendigungAb, belohnungen }]:
//  - mit vorlage: neues Event – Werte, Bilder, Welt, Look und Texte kommen von der Vorlage im Code (wie eine Wiederholungs-Datei),
//    Zeiten und Belohnungen vom Server. Es wird an EVENTS angehängt (alle Stellen lesen dieselbe Liste).
//  - ohne vorlage: Event aus dem Code, nur die Belohnungen kommen vom Server.
// Gilt nur bei Schalter 'serverevents' an; sonst (oder ohne Server-Stand) alles wie im Code. Kein HTML, kein Netz.
import { EVENTS, aufloesen } from '../inhalte/events/index.js';
import { ALLE_CHARAKTERE } from '../inhalte/mitarbeiter/index.js';
import { belohnungenFehler } from './eventbelohnungen.js';

const PFLICHT = ['start', 'ende', 'ranglisteEnde', 'belohnungBis'];
const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const dazu = new Set(); // ids der angehängten Kalender-Events
const original = new Map(); // id → Belohnungen aus dem Code (Code-Events mit Server-Belohnungen)

const gueltig = (t) => typeof t === 'string' && t.length <= 40 && Number.isFinite(Date.parse(t));
const charakterDa = (id) => ALLE_CHARAKTERE.some((c) => c.id === id);

// roh = Server-Antwort (oder gemerkter Stand), an = Schalter 'serverevents'. Rückgabe: ids, die vom Server kommen
export function serverEventsSetzen(roh, an, events = EVENTS, kartenGueltig = charakterDa) {
  for (let i = events.length - 1; i >= 0; i--) if (dazu.has(events[i].id) && events[i].kalender) events.splice(i, 1);
  dazu.clear();
  for (const [id, b] of original) { const e = events.find((x) => x.id === id); if (e) e.belohnungen = b; }
  original.clear();
  if (!an || !Array.isArray(roh)) return [];
  const ids = [];
  for (const z of roh.slice(0, 60)) {
    if (!z || typeof z !== 'object' || typeof z.id !== 'string' || z.id.length > 40 || !ID.test(z.id)) continue;
    const belohnungen = z.belohnungen && !belohnungenFehler(z.belohnungen, kartenGueltig) ? z.belohnungen : null;
    const vorhanden = events.find((e) => e.id === z.id);
    if (vorhanden) {
      if (!belohnungen) continue;
      original.set(vorhanden.id, vorhanden.belohnungen);
      vorhanden.belohnungen = belohnungen;
      ids.push(z.id);
      continue;
    }
    if (typeof z.vorlage !== 'string' || !ID.test(z.vorlage) || !PFLICHT.every((f) => gueltig(z[f]))) continue;
    let e;
    try {
      e = aufloesen({ id: z.id, vorlage: z.vorlage, ...Object.fromEntries(PFLICHT.map((f) => [f, z[f]])),
        ...(gueltig(z.testStart) ? { testStart: z.testStart } : {}), ...(gueltig(z.ankuendigungAb) ? { ankuendigungAb: z.ankuendigungAb } : {}) });
    } catch { continue; } // Vorlage gibt es in dieser Version nicht
    if (belohnungen) e.belohnungen = belohnungen;
    e.kalender = true; // Zeiten kommen schon vom Server – js/logik/eventzeiten.js lässt das Event in Ruhe
    events.push(e);
    dazu.add(z.id);
    ids.push(z.id);
  }
  return ids;
}
