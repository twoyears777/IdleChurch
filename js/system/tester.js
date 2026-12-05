// SYSTEM: Tester-Konto (ab 0.47.0, Wunsch Lukas: Events vorab auf dem eigenen Konto testen).
// Der Server (Tabelle idlechurch_tester, RPC idlechurch_tester_pruefen) sagt, ob das eingeloggte Konto Tester ist.
// Die Antwort wird gemerkt (localStorage idlechurch_tester = '1'), damit js/start.js schon beim nächsten Start
// – auch offline – richtig entscheidet. Ausgeloggt = kein Tester. Netzfehler ändern nichts.
import { rufen } from './rangliste.js';

export const TESTER_SCHLUESSEL = 'idlechurch_tester';

export function testerGemerkt(speicher = globalThis.localStorage) {
  try { return speicher?.getItem(TESTER_SCHLUESSEL) === '1'; } catch { return false; }
}

export function testerMerken(an, speicher = globalThis.localStorage) {
  try {
    if (an) speicher?.setItem(TESTER_SCHLUESSEL, '1');
    else speicher?.removeItem(TESTER_SCHLUESSEL);
  } catch { /* egal */ }
}

// → true/false (Antwort des Servers) oder null (keine verwertbare Antwort: Fehler, abgelaufene Sitzung)
export async function testerFragen(token, aufruf = rufen) {
  if (!token) return false;
  const r = await aufruf('idlechurch_tester_pruefen', { p_token: token });
  if (!r || r.fehler || typeof r.tester !== 'boolean') return null;
  return r.tester;
}
