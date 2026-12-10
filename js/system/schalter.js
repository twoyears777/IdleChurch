// SYSTEM: Schalter vom Server laden (ab 0.79.0, Wunsch Lukas 10.12.2026). Supabase-RPC idlechurch_schalter_lesen
// (werkzeuge/sql/supabase-0.79.0-schalter.sql) → { name: true|false|'tester' }. Abruf beim Start, alle SCHALTER.neuHolenMin
// Minuten (nur sichtbar) und beim Zurückkommen. Der letzte Stand wird gemerkt (localStorage), damit er offline gilt.
// Ohne jeden Stand: Voreinstellung aus js/inhalte/schalter.js (Lukas: 2a). Keine Texte, kein Design.
import { rufen } from './rangliste.js';
import { schalterSetzen } from '../logik/schalter.js';
import { SCHALTER } from '../inhalte/schalter.js';

const GEMERKT = 'idlechurch_schalter';

function gemerktLaden() {
  try { return JSON.parse(localStorage.getItem(GEMERKT) || 'null'); } catch { return null; }
}
schalterSetzen(gemerktLaden()); // sofort beim Laden des Moduls, damit schon der erste Aufbau den gemerkten Stand kennt

async function holen(beiAenderung) {
  try {
    const roh = await rufen('idlechurch_schalter_lesen', {});
    const vorher = JSON.stringify(gemerktLaden() || {});
    const neu = schalterSetzen(roh);
    try { localStorage.setItem(GEMERKT, JSON.stringify(neu)); } catch { /* egal */ }
    if (vorher !== JSON.stringify(neu) && typeof beiAenderung === 'function') beiAenderung();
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
