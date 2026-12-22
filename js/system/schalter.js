// SYSTEM: Schalter vom Server laden (ab 0.79.0, Wunsch Lukas 10.12.2026). Supabase-RPC idlechurch_schalter_lesen
// (werkzeuge/sql/supabase-0.79.0-schalter.sql) → { name: true|false|'tester' }. Abruf beim Start, alle SCHALTER.neuHolenMin
// Minuten (nur sichtbar) und beim Zurückkommen. Der letzte Stand wird gemerkt (localStorage), damit er offline gilt.
// Ohne jeden Stand: Voreinstellung aus js/inhalte/schalter.js (Lukas: 2a). Keine Texte, kein Design.
import { rufen } from './rangliste.js';
import { schalterSetzen, schalterAn, freigabenSetzen } from '../logik/schalter.js';
import { freigabenGemerkt } from './tester.js'; // ab 0.87.0: Spezial-Tester
import { eventZeitenSetzen } from '../logik/eventzeiten.js';
import { serverEventsSetzen } from '../logik/serverevents.js'; // ab 0.92.0: Event-Kalender im Admin-Panel
import { SCHALTER } from '../inhalte/schalter.js';
import { lokal, schreiben } from '../logik/ablage.js';

const GEMERKT = 'idlechurch_schalter';
const ZEITEN = 'idlechurch_eventzeiten'; // ab 0.81.0: Event-Zeiten aus dem Admin-Panel (RPC idlechurch_eventzeiten_lesen)
const KALENDER = 'idlechurch_serverevents'; // ab 0.92.0: Events aus dem Admin-Kalender (RPC idlechurch_events_lesen)

function gemerktLaden(schluessel = GEMERKT) {
  try { return JSON.parse(localStorage.getItem(schluessel) || 'null'); } catch { return null; }
}
freigabenSetzen(freigabenGemerkt()); // ab 0.87.0: gemerkte Freigaben (Spezial-Tester) vor dem ersten Aufbau
schalterSetzen(gemerktLaden()); // sofort beim Laden des Moduls, damit schon der erste Aufbau den gemerkten Stand kennt
// ab 0.92.0: erst die Kalender-Events (hängen an EVENTS an), dann die Zeiten der Code-Events
const zeitenAnwenden = () => JSON.stringify([serverEventsSetzen(gemerktLaden(KALENDER), schalterAn('serverevents')),
  eventZeitenSetzen(gemerktLaden(ZEITEN), schalterAn('eventzeiten'))]);
zeitenAnwenden(); // Tester-Stand kommt erst später (js/start.js) – deshalb nach jedem Abruf erneut

async function zeitenHolen() {
  if (schalterAn('eventzeiten')) {
    try {
      const roh = await rufen('idlechurch_eventzeiten_lesen', {});
      if (roh && typeof roh === 'object' && !Array.isArray(roh)) localStorage.setItem(ZEITEN, JSON.stringify(roh));
    } catch { /* offline: gemerkter Stand bleibt */ }
  }
  if (schalterAn('serverevents')) {
    try {
      const roh = await rufen('idlechurch_events_lesen', {});
      if (Array.isArray(roh)) localStorage.setItem(KALENDER, JSON.stringify(roh));
    } catch { /* offline: gemerkter Stand bleibt */ }
  }
}

async function holen(beiAenderung) {
  try {
    const roh = await rufen('idlechurch_schalter_lesen', {});
    const vorher = JSON.stringify(gemerktLaden() || {});
    // ab 1.13.0 (Stabilitäts-Check): leere oder kaputte Antwort (Anmelde-Seite im WLAN, Proxy) ist kein Stand – vorher
    // fielen dann alle Schalter auf die Voreinstellung zurück und das wurde auch noch gemerkt.
    const leer = !roh || typeof roh !== 'object' || Array.isArray(roh) || (Object.keys(roh).length === 0 && vorher !== '{}');
    if (leer) return;
    const zeitenVorher = zeitenAnwenden();
    const zeitenRohVorher = localStorage.getItem(ZEITEN);
    const kalenderRohVorher = localStorage.getItem(KALENDER);
    const neu = schalterSetzen(roh);
    schreiben(lokal(), GEMERKT, neu);
    await zeitenHolen();
    const zeitenNeu = zeitenAnwenden() !== zeitenVorher || localStorage.getItem(ZEITEN) !== zeitenRohVorher
      || localStorage.getItem(KALENDER) !== kalenderRohVorher;
    if ((vorher !== JSON.stringify(neu) || zeitenNeu) && typeof beiAenderung === 'function') beiAenderung();
  } catch {
    // offline oder Server-Fehler: gemerkter Stand bleibt
  }
}

// beiAenderung: wird aufgerufen, wenn sich ein Schalter geändert hat (z. B. Welt neu zeichnen)
export function schalterEinrichten(beiAenderung = null) {
  holen(beiAenderung);
  setInterval(() => { if (!document.hidden) holen(beiAenderung); }, SCHALTER.neuHolenMin * 60 * 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) holen(beiAenderung); });
}
