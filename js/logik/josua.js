// LOGIK: Josua „Die Verteilung des verheißenen Landes an die Stämme“ (ab 0.32.0, Wunsch Lukas).
// Beim Prestige darf man Ministries wählen, die im neuen Durchlauf sicher dabei sind; ab einem Karten-Level auch ihren Platz.
// Stufen in js/inhalte/mitarbeiter/josua.js (josuaStufen). Das Ziehen selbst steht in plaetze.js → plaetzeZiehen.
// Kein HTML, keine Texte, keine Farben.
import { BESONDERE } from '../inhalte/mitarbeiter/index.js';

// Der Charakter mit der Fähigkeit (Josua)
export const JOSUA = BESONDERE.find((c) => c.josuaStufen) || null;

// Was auf einem Level gilt: { ministries: Anzahl wählbarer Ministries, platzWaehlbar } (alle Stufen bis zum Level zusammen).
export function josuaWerte(level, c = JOSUA) {
  const w = { ministries: 0, platzWaehlbar: false };
  const lv = Math.floor(level || 0);
  for (const s of c?.josuaStufen || []) {
    if (lv < s.abLevel) continue;
    if (s.ministries) w.ministries = Math.max(w.ministries, s.ministries);
    if (s.platzWaehlbar) w.platzWaehlbar = true;
  }
  return w;
}

// Nächste Stufe über dem Level (für den Hinweis „Nächster Kartenbonus auf Level x“), sonst null.
export function josuaNaechsteStufe(level, c = JOSUA) {
  const lv = Math.floor(level || 0);
  return (c?.josuaStufen || []).filter((s) => s.abLevel > lv).sort((a, b) => a.abLevel - b.abLevel)[0] || null;
}

// Bringt genau dieses Level eine neue Stufe?
export function josuaStufeAuf(level, c = JOSUA) {
  return (c?.josuaStufen || []).find((s) => s.abLevel === Math.floor(level || 0)) || null;
}

// Level von Josua im Spielstand (0 = nicht freigeschaltet)
export function josuaLevel(zustand) {
  return JOSUA ? zustand.dauerhaft.mitarbeiter[JOSUA.id]?.level || 0 : 0;
}

// Wunsch für das Prestige auf das zuschneiden, was Josua gerade erlaubt.
// wunsch = [{ id, platz? }] (platz ab 1); topf = Ministries, die gezogen werden können; anzahl = Plätze im neuen Lauf.
// Nicht verfügbare oder doppelte Ministries, zu viele Wünsche, ungültige oder doppelte Plätze werden still ignoriert.
// Ohne Josua: leere Liste (alles zufällig).
export function josuaWunsch(zustand, wunsch, topf, anzahl) {
  const { ministries, platzWaehlbar } = josuaWerte(josuaLevel(zustand));
  if (!ministries || !Array.isArray(wunsch)) return [];
  const erlaubt = new Set((topf || []).map((m) => m.id));
  const ids = new Set(), plaetze = new Set(), liste = [];
  for (const w of wunsch) {
    if (liste.length >= Math.min(ministries, anzahl)) break;
    const id = w && typeof w.id === 'string' ? w.id : null;
    if (!id || !erlaubt.has(id) || ids.has(id)) continue;
    ids.add(id);
    const p = Number(w.platz);
    const platz = platzWaehlbar && Number.isInteger(p) && p >= 1 && p <= anzahl && !plaetze.has(p) ? p : null;
    if (platz) plaetze.add(platz);
    liste.push(platz ? { id, platz } : { id });
  }
  return liste;
}
