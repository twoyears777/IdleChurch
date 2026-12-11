// LOGIK: Bonus-Codes per QR-Code (ab 0.93.0, Wunsch Lukas). Kein HTML, kein Netz, kein localStorage.
// Eingelöste Codes stehen in dauerhaft.codes (bleiben über Prestige). Segen genau wie eingetragen.
import { CODES } from '../inhalte/codes.js';

// Code-id aus gescanntem Text oder Adresse (?code=…). Auch nackter Text („jugendkreis“). null = kein Code.
export function codeAusText(text) {
  const t = String(text || '').trim();
  if (!t || t.length > 500) return null;
  let id = null;
  try { id = new URL(t).searchParams.get(CODES.parameter); } catch { id = /^[a-z0-9-]{2,40}$/i.test(t) ? t : null; }
  if (id === null && t.startsWith('?')) id = new URLSearchParams(t).get(CODES.parameter);
  return id ? id.trim().toLowerCase() : null;
}

// Code aus location.search (null = keiner)
export function codeAusSuche(suche) {
  try { const id = new URLSearchParams(suche || '').get(CODES.parameter); return id ? id.trim().toLowerCase() : null; } catch { return null; }
}

// Adresse ohne Code (andere Parameter bleiben)
export function ohneCode(suche) {
  const p = new URLSearchParams(suche || '');
  p.delete(CODES.parameter);
  const rest = p.toString();
  return rest ? '?' + rest : '';
}

// Einlösen. Rückgabe { ok: true, segen } oder { fehler: 'unbekannt' | 'abgelaufen' | 'schon' }
export function codeEinloesen(zustand, id, jetzt) {
  const c = CODES.liste.find((x) => x.id === id);
  if (!c) return { fehler: 'unbekannt' };
  const d = zustand.dauerhaft;
  if ((d.codes || []).includes(c.id)) return { fehler: 'schon' };
  if (c.bis && !(jetzt < Date.parse(c.bis))) return { fehler: 'abgelaufen' };
  const segen = Math.max(0, Math.floor(Number(c.segen) || 0));
  d.segen = (Number(d.segen) || 0) + segen;
  d.codes = [...(d.codes || []), c.id].slice(-CODES.gemerktMax);
  return { ok: true, segen };
}

// Spielstand prüfen (speicher.js → ergaenzen). Alte Spielstände: noch keine Codes.
export function codesErgaenzen(dauerhaft) {
  const c = Array.isArray(dauerhaft.codes) ? dauerhaft.codes : [];
  dauerhaft.codes = c.filter((x) => typeof x === 'string' && x.length <= 40).slice(-CODES.gemerktMax);
}
