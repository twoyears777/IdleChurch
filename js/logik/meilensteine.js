// LOGIK: Meilenstein-Truhen beim Prestige (ab 0.67.0, Wunsch Lukas 08.12.2026).
// Bei Prestige 10, 20, 30, 40 eine Silbertruhe, bei 50 eine Goldtruhe (Werte REGELN.meilensteinTruhen), geschenkt.
// dauerhaft.meilensteinTruhen = Prestige-Nummern, deren Truhe schon abgeholt ist. Erreicht man den Meilenstein beim Prestige,
// öffnet main.js die Truhe sofort; wer schon darüber ist (Spielstand vor 0.67.0), holt alle verpassten im Prestige-Fenster ab.
// Kein HTML, keine Texte.
import { REGELN } from '../inhalte/regeln.js';
import { truheGeschenkt } from './truhen.js';

const abgeholt = (zustand) => (Array.isArray(zustand.dauerhaft.meilensteinTruhen) ? zustand.dauerhaft.meilensteinTruhen : []);

// Meilensteine, die erreicht, aber noch nicht abgeholt sind (aufsteigend): [{ prestige, truhe }]
export function offeneMeilensteine(zustand) {
  const p = Math.max(0, Math.floor(Number(zustand.dauerhaft.prestige) || 0));
  const schon = abgeholt(zustand);
  return REGELN.meilensteinTruhen.filter((m) => p >= m.prestige && !schon.includes(m.prestige));
}

// Nächster noch nicht erreichter Meilenstein oder null
export function naechsterMeilenstein(zustand) {
  const p = Math.max(0, Math.floor(Number(zustand.dauerhaft.prestige) || 0));
  return REGELN.meilensteinTruhen.find((m) => m.prestige > p) || null;
}

// Truhe des Meilensteins öffnen. Rückgabe: { prestige, truhe, karten, spenden } oder null (nicht erreicht / schon abgeholt)
export function meilensteinAbholen(zustand, prestigeNr, zufall = Math.random) {
  const m = offeneMeilensteine(zustand).find((x) => x.prestige === Number(prestigeNr));
  if (!m) return null;
  const r = truheGeschenkt(zustand, m.truhe, zufall);
  if (!r) return null;
  zustand.dauerhaft.meilensteinTruhen = [...abgeholt(zustand), m.prestige].sort((a, b) => a - b);
  return { prestige: m.prestige, truhe: m.truhe, karten: r.karten, spenden: r.spenden };
}
