// LOGIK: Schalter auf dem Server (ab 0.79.0, Wunsch Lukas). Der Stand kommt von js/system/schalter.js (Server bzw. zuletzt
// gemerkter Stand); fehlt ein Name dort, gilt die Voreinstellung aus js/inhalte/schalter.js. Kein HTML, kein Netz.
import { SCHALTER } from '../inhalte/schalter.js';
import { istTester } from './events.js'; // Tester-Konten (Server-Tabelle idlechurch_tester), nur zur Laufzeit gelesen

const TESTER = 'tester';
let stand = {};

// Stand übernehmen: nur { name: true | false | 'tester' }, alles andere wird ignoriert.
// 'tester' (ab 0.79.0, Wunsch Lukas): nur für Tester-Konten an – neue Funktionen erst live auf dem eigenen Konto prüfen.
export function schalterSetzen(roh) {
  const neu = {};
  if (roh && typeof roh === 'object' && !Array.isArray(roh)) {
    for (const [name, an] of Object.entries(roh)) if ((typeof an === 'boolean' || an === TESTER) && name.length <= 80) neu[name] = an;
  }
  stand = neu;
  return neu;
}

export function schalterAn(name) {
  if (stand[name] === TESTER) return istTester();
  if (typeof stand[name] === 'boolean') return stand[name];
  if (typeof SCHALTER.voreinstellung[name] === 'boolean') return SCHALTER.voreinstellung[name];
  if (typeof name === 'string' && name.startsWith('event:')) return SCHALTER.eventVoreinstellung;
  return true;
}

export const eventSchalter = (id) => 'event:' + id;
