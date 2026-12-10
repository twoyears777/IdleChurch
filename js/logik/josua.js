// LOGIK: Josua „Die Verteilung des verheißenen Landes an die Stämme“ (ab 0.32.0, Wunsch Lukas).
// Bis 0.34.0: beim Prestige Ministries wählen, die sicher dabei sind. Ab 0.35.0 wählt jeder seine Ministries selbst
// (Seite „Neuer Durchlauf“, js/logik/pruefungen.js), deshalb neue Fähigkeit (Vorschlag Claude): auf der Auswahlseite
// Prüfungen neu würfeln und ab einem Karten-Level eine Prüfung streichen.
// Stufen in js/inhalte/mitarbeiter/josua.js (josuaStufen). Kein HTML, keine Texte, keine Farben.
import { BESONDERE } from '../inhalte/mitarbeiter/index.js';

// Der Charakter mit der Fähigkeit (Josua)
export const JOSUA = BESONDERE.find((c) => c.josuaStufen) || null;

// Was auf einem Level gilt: { neuWuerfeln: so oft pro Durchlauf, streichen: so viele Prüfungen } (alle Stufen bis zum Level).
export function josuaWerte(level, c = JOSUA) {
  const w = { neuWuerfeln: 0, streichen: 0, mauern: 0, mauernSegen: 0 }; // mauern ab 0.86.1 (Schalter „gabenneu“)
  const lv = Math.floor(level || 0);
  for (const s of c?.josuaStufen || []) {
    if (lv < s.abLevel) continue;
    if (s.neuWuerfeln) w.neuWuerfeln = Math.max(w.neuWuerfeln, s.neuWuerfeln);
    if (s.streichen) w.streichen = Math.max(w.streichen, s.streichen);
    if (s.mauern) { w.mauern = Math.max(w.mauern, s.mauern); w.mauernSegen = Math.max(w.mauernSegen, s.mauernSegen || 0); }
  }
  if (!w.mauern) { delete w.mauern; delete w.mauernSegen; } // nur dabei, wenn es die Stufe gibt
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

// Wie oft man auf der offenen Auswahlseite noch würfeln bzw. streichen darf
export function josuaRest(zustand) {
  const w = josuaWerte(josuaLevel(zustand));
  const a = zustand.lauf.auswahl || {};
  const r = { neuWuerfeln: Math.max(0, w.neuWuerfeln - (a.gewuerfelt || 0)), streichen: Math.max(0, w.streichen - (a.gestrichen || 0)) };
  if (w.mauern) { r.mauern = Math.max(0, w.mauern - (a.gefallen || 0)); r.mauernSegen = w.mauernSegen; }
  return r;
}
