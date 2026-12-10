// LOGIK: Schalter „gabenneu“ (ab 0.88.1, Wunsch Lukas 10.12.2026: Gaben überarbeitet, mit Schalter).
// Charaktere mit einem Block gabenNeu (js/inhalte/mitarbeiter/*.js) lesen diese Felder je nach Schalter:
// an → Werte aus gabenNeu, aus → die alten Werte. Dafür bekommen die Felder einmal einen Getter, alles andere im
// Spiel liest die Felder ganz normal (c.alleMinistries, c.zeitSegen …). Kein HTML, keine Texte.
import { ALLE_CHARAKTERE } from '../inhalte/mitarbeiter/index.js';
import { schalterAn } from './schalter.js';

export const GABEN_NEU = 'gabenneu';
export const gabenNeuAn = () => schalterAn(GABEN_NEU);

for (const c of ALLE_CHARAKTERE) {
  if (!c.gabenNeu || c.__gabenNeu) continue;
  for (const k of Object.keys(c.gabenNeu)) {
    const alt = c[k];
    Object.defineProperty(c, k, { get: () => (gabenNeuAn() ? c.gabenNeu[k] : alt), enumerable: true, configurable: true });
  }
  Object.defineProperty(c, '__gabenNeu', { value: true });
}
