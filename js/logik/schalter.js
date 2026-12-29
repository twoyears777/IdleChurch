// LOGIK: Schalter auf dem Server (ab 0.79.0, Wunsch Lukas). Der Stand kommt von js/system/schalter.js (Server bzw. zuletzt
// gemerkter Stand); fehlt ein Name dort, gilt die Voreinstellung aus js/inhalte/schalter.js. Kein HTML, kein Netz.
import { SCHALTER } from '../inhalte/schalter.js';
import { istTester } from './events.js'; // Tester-Konten (Server-Tabelle idlechurch_tester), nur zur Laufzeit gelesen

const TESTER = 'tester';
let stand = {};
let freigaben = new Set(); // ab 0.87.0: Spezial-Tester – Schalter, die für dieses Konto freigegeben sind (Server)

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

// ab 0.87.0 (Wunsch Lukas): Spezial-Tester – nur Namen (Text, max. 80 Zeichen), höchstens 200
export function freigabenSetzen(liste) {
  freigaben = new Set(Array.isArray(liste) ? liste.filter((n) => typeof n === 'string' && n.length > 0 && n.length <= 80).slice(0, 200) : []);
  return [...freigaben];
}

export function schalterAn(name) {
  // 'tester': alle Tester (Lukas 2b) + Spezial-Tester mit Freigabe genau für diesen Schalter
  if (stand[name] === TESTER) return istTester() || freigaben.has(name);
  if (typeof stand[name] === 'boolean') return stand[name];
  if (typeof SCHALTER.voreinstellung[name] === 'boolean') return SCHALTER.voreinstellung[name];
  if (typeof name === 'string' && name.startsWith('event:')) return SCHALTER.eventVoreinstellung;
  return true;
}

export const eventSchalter = (id) => 'event:' + id;

// ab 1.33.0: Ist dieses Ministry gerade im Spiel? Ohne eigenen Schalter immer, sonst nur, solange er für dieses Konto an ist.
// Alles, was Ministry-Karten verteilt oder zeigt, fragt hier (Truhen, Shop, Trades, Sammlung, Auswahl, Gaben).
export const ministryAn = (ministry) => !ministry?.schalter || schalterAn(ministry.schalter);
