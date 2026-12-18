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
// Ab 1.9.1 (Wunsch Lukas 18.12.2026): ein Code kann mehrere Runden haben (mehrere Einträge mit derselben id,
// je mit `runde`, `von`, `bis`). Gilt die Runde gerade, wird `id@runde` gemerkt – derselbe QR-Code lässt sich so
// je Runde einmal einlösen. Einträge ohne `runde` merken nur die id (wie vor 1.9.1).
export function codeEinloesen(zustand, id, jetzt) {
  const alle = CODES.liste.filter((x) => x.id === id);
  if (!alle.length) return { fehler: 'unbekannt' };
  const gilt = (x) => !(x.von && jetzt < Date.parse(x.von)) && !(x.bis && !(jetzt < Date.parse(x.bis)));
  const c = alle.find(gilt);
  const schluessel = (x) => (x.runde ? `${x.id}@${x.runde}` : x.id);
  const d = zustand.dauerhaft;
  const gemerkt = d.codes || [];
  if (!c) return { fehler: alle.some((x) => gemerkt.includes(schluessel(x))) ? 'schon' : 'abgelaufen' };
  if (gemerkt.includes(schluessel(c))) return { fehler: 'schon' };
  const segen = Math.max(0, Math.floor(Number(c.segen) || 0));
  d.segen = (Number(d.segen) || 0) + segen;
  d.codes = [...gemerkt, schluessel(c)].slice(-CODES.gemerktMax);
  return { ok: true, segen };
}

// Spielstand prüfen (speicher.js → ergaenzen). Alte Spielstände: noch keine Codes.
export function codesErgaenzen(dauerhaft) {
  const c = Array.isArray(dauerhaft.codes) ? dauerhaft.codes : [];
  dauerhaft.codes = c.filter((x) => typeof x === 'string' && x.length <= 40).slice(-CODES.gemerktMax);
}
