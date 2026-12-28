// SYSTEM: Notausgang für DESERT (ab 1.29.0). Beendet das Handy die App beim Laden hart (Speicher voll), merkt das keine Fehlerbehandlung,
// und js/start.js ging beim nächsten Öffnen wieder nach DESERT – für immer, die Kirche war nicht mehr erreichbar.
// Darum zählt jeder Start mit, bis er gelungen ist: Sind zwei hintereinander nicht gelungen, geht es zurück in die Kirche.
import { merken, vergessen, gemerkt } from '../logik/ablage.js';

export const STARTS = 'idlechurch_match_starts', HOECHSTENS = 2;
const STEHT_MS = 8000; // so lange muss das Menü stehen, damit ein Start als gelungen gilt

// true = darf starten (und zählt mit), false = zu oft gescheitert (Zähler wieder auf Anfang, ein neuer Versuch über den Knopf geht)
export function startVersuchen(speicher) {
  const n = Number(gemerkt(STARTS, speicher)) || 0;
  if (n >= HOECHSTENS) { vergessen(STARTS, speicher); return false; }
  merken(STARTS, String(n + 1), speicher);
  return true;
}
export const startGelungen = (speicher) => vergessen(STARTS, speicher);
// Das Menü steht, oder die App wird normal weggelegt (ein Absturz meldet sich nicht ab): Dann war es kein Absturz beim Laden
export function startBeobachten() {
  document.addEventListener('visibilitychange', () => { if (document.hidden) startGelungen(); });
  return () => { setTimeout(startGelungen, STEHT_MS); };
}
