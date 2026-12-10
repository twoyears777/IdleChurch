// SYSTEM: Tester-Konto (ab 0.47.0, Wunsch Lukas: Events vorab auf dem eigenen Konto testen).
// Der Server (Tabelle idlechurch_tester, RPC idlechurch_tester_pruefen) sagt, ob das eingeloggte Konto Tester ist.
// Die Antwort wird gemerkt (localStorage idlechurch_tester = '1'), damit js/start.js schon beim nächsten Start
// – auch offline – richtig entscheidet. Ausgeloggt = kein Tester. Netzfehler ändern nichts.
import { rufen } from './rangliste.js';

const TESTER_SCHLUESSEL = 'idlechurch_tester';
const FREIGABEN_SCHLUESSEL = 'idlechurch_freigaben'; // ab 0.87.0: Spezial-Tester – freigegebene Schalter (JSON-Liste)

export function testerGemerkt(speicher = globalThis.localStorage) {
  try { return speicher?.getItem(TESTER_SCHLUESSEL) === '1'; } catch { return false; }
}

export function testerMerken(an, speicher = globalThis.localStorage) {
  try {
    if (an) speicher?.setItem(TESTER_SCHLUESSEL, '1');
    else speicher?.removeItem(TESTER_SCHLUESSEL);
  } catch { /* egal */ }
}

// ab 0.87.0: Freigaben für Spezial-Tester (Liste von Schalter-Namen) merken, damit sie schon beim Start gelten
export function freigabenGemerkt(speicher = globalThis.localStorage) {
  try {
    const liste = JSON.parse(speicher?.getItem(FREIGABEN_SCHLUESSEL) || '[]');
    return Array.isArray(liste) ? liste.filter((n) => typeof n === 'string') : [];
  } catch { return []; }
}

export function freigabenMerken(liste, speicher = globalThis.localStorage) {
  try {
    if (Array.isArray(liste) && liste.length) speicher?.setItem(FREIGABEN_SCHLUESSEL, JSON.stringify(liste));
    else speicher?.removeItem(FREIGABEN_SCHLUESSEL);
  } catch { /* egal */ }
}

// → { tester, freigaben } (Antwort des Servers) oder null (keine verwertbare Antwort). Ohne Token: nichts.
// freigaben (ab 0.87.0) fehlt bei altem Server-Stand → leere Liste.
export async function testerAbfragen(token, aufruf = rufen) {
  if (!token) return { tester: false, freigaben: [] };
  const r = await aufruf('idlechurch_tester_pruefen', { p_token: token });
  if (!r || r.fehler || typeof r.tester !== 'boolean') return null;
  return { tester: r.tester, freigaben: Array.isArray(r.freigaben) ? r.freigaben.filter((n) => typeof n === 'string') : [] };
}

// → true/false (Antwort des Servers) oder null (keine verwertbare Antwort: Fehler, abgelaufene Sitzung)
export async function testerFragen(token, aufruf = rufen) {
  const r = await testerAbfragen(token, aufruf);
  return r ? r.tester : null;
}
