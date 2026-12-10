// SYSTEM: Schalter vom Server laden (ab 0.79.0, Wunsch Lukas 10.12.2026). Supabase-RPC idlechurch_schalter_lesen
// (werkzeuge/sql/supabase-0.79.0-schalter.sql) → { name: true|false|'tester' }. Abruf beim Start, alle SCHALTER.neuHolenMin
// Minuten (nur sichtbar) und beim Zurückkommen. Der letzte Stand wird gemerkt (localStorage), damit er offline gilt.
// Ohne jeden Stand: Voreinstellung aus js/inhalte/schalter.js (Lukas: 2a). Keine Texte, kein Design.
import { rufen } from './rangliste.js';
import { schalterSetzen, schalterAn, freigabenSetzen } from '../logik/schalter.js';
import { freigabenGemerkt } from './tester.js'; // ab 0.87.0: Spezial-Tester
import { eventZeitenSetzen } from '../logik/eventzeiten.js';
import { SCHALTER } from '../inhalte/schalter.js';

const GEMERKT = 'idlechurch_schalter';
const ZEITEN = 'idlechurch_eventzeiten'; // ab 0.81.0: Event-Zeiten aus dem Admin-Panel (RPC idlechurch_eventzeiten_lesen)

function gemerktLaden(schluessel = GEMERKT) {
  try { return JSON.parse(localStorage.getItem(schluessel) || 'null'); } catch { return null; }
}
freigabenSetzen(freigabenGemerkt()); // ab 0.87.0: gemerkte Freigaben (Spezial-Tester) vor dem ersten Aufbau
schalterSetzen(gemerktLaden()); // sofort beim Laden des Moduls, damit schon der erste Aufbau den gemerkten Stand kennt
const zeitenAnwenden = () => JSON.stringify(eventZeitenSetzen(gemerktLaden(ZEITEN), schalterAn('eventzeiten')));
zeitenAnwenden(); // Tester-Stand kommt erst später (js/start.js) – deshalb nach jedem Abruf erneut

async function zeitenHolen() {
  if (!schalterAn('eventzeiten')) return;
  try {
    const roh = await rufen('idlechurch_eventzeiten_lesen', {});
    if (roh && typeof roh === 'object' && !Array.isArray(roh)) localStorage.setItem(ZEITEN, JSON.stringify(roh));
  } catch { /* offline: gemerkter Stand bleibt */ }
}

async function holen(beiAenderung) {
  try {
    const roh = await rufen('idlechurch_schalter_lesen', {});
    const vorher = JSON.stringify(gemerktLaden() || {});
    const zeitenVorher = zeitenAnwenden();
    const zeitenRohVorher = localStorage.getItem(ZEITEN);
    const neu = schalterSetzen(roh);
    try { localStorage.setItem(GEMERKT, JSON.stringify(neu)); } catch { /* egal */ }
    await zeitenHolen();
    const zeitenNeu = zeitenAnwenden() !== zeitenVorher || localStorage.getItem(ZEITEN) !== zeitenRohVorher;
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
