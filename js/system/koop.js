// SYSTEM: Server-Aufrufe des Koop-Multiplayers (ab 0.88.0, Wunsch Lukas). RPCs in werkzeuge/sql/supabase-0.88.0-koop.sql,
// nur mit Sitzungs-Token (eingeloggt). Antworten: { ok, partie } | { fehler, partie? } | Lesen: { jetzt, partie, warten }.
// Netzfehler werfen (der Aufrufer zeigt „Keine Verbindung“).
import { rufen } from './rangliste.js';
import { koopBestzeitenPruefen, koopWochePruefen } from '../logik/koop.js';

export const koopLesen = (token) => rufen('idlechurch_koop_lesen', { p_token: token });
export const koopEinladen = (token, name, plaetze, charaktere) =>
  rufen('idlechurch_koop_einladen', { p_token: token, p_name: name, p_plaetze: plaetze, p_charaktere: charaktere });
export const koopAnnehmen = (token, id, charaktere, faktoren) =>
  rufen('idlechurch_koop_annehmen', { p_token: token, p_id: id, p_charaktere: charaktere, p_faktoren: faktoren });
export const koopAufgeben = (token, id) => rufen('idlechurch_koop_aufgeben', { p_token: token, p_id: id });
export const koopKaufen = (token, id, platz, stufe, anzahl) =>
  rufen('idlechurch_koop_kaufen', { p_token: token, p_id: id, p_platz: platz, p_stufe: stufe, p_anzahl: anzahl });
export const koopBauen = (token, id, platz) => rufen('idlechurch_koop_bauen', { p_token: token, p_id: id, p_platz: platz });
export const koopBelohnungHolen = (token, id) => rufen('idlechurch_koop_belohnung', { p_token: token, p_id: id });
export const koopGesehen = (token, id) => rufen('idlechurch_koop_gesehen', { p_token: token, p_id: id }, { keepalive: true }).catch(() => null);
// ab 0.96.0: Bestzeiten (schnellster Sieg je Team auf Karte 2) statt Siege → [{ platz, team, ms, ich }]
export async function koopRanglisteLesen(token, anzahl) {
  return koopBestzeitenPruefen(await rufen('idlechurch_koop_bestzeiten', { p_token: token || null, p_anzahl: anzahl }));
}
// ab 0.97.0: Wochenrangliste (werkzeuge/sql/supabase-0.97.0-koop-woche.sql) → { bis, liste }, offene Wochen-Belohnungen, Abholen
export async function koopWocheLesen(token, anzahl) {
  return koopWochePruefen(await rufen('idlechurch_koop_woche', { p_token: token || null, p_anzahl: anzahl }));
}
export const koopWochenpreiseLesen = (token) => rufen('idlechurch_koop_wochenpreise', { p_token: token });
export const koopWochenpreisAbholen = (token, woche) => rufen('idlechurch_koop_wochenpreis_abholen', { p_token: token, p_woche: woche });
// ab 0.91.0 (Koop live): Chat (werkzeuge/sql/supabase-0.91.0-koop-live.sql) → { ok, nachrichten } | { ok, id } | { fehler }
export const koopChatLesen = (token, id) => rufen('idlechurch_koop_chat_lesen', { p_token: token, p_id: id });
export const koopSchreiben = (token, id, text) => rufen('idlechurch_koop_schreiben', { p_token: token, p_id: id, p_text: text });
// Gelesen-Stand des Chats (neueste gelesene Nachricht des Partners) je Partie, pro Gerät: { partie, id }
const CHAT_GELESEN = 'idlechurch_koop_chat_gelesen';
export function koopChatGelesen(partieId) {
  try { const g = JSON.parse(localStorage.getItem(CHAT_GELESEN) || 'null'); return g?.partie === partieId ? Number(g.id) || 0 : 0; } catch { return 0; }
}
export function koopChatGelesenSetzen(partieId, id) {
  try { localStorage.setItem(CHAT_GELESEN, JSON.stringify({ partie: partieId, id })); } catch { /* egal */ }
}
// ab 0.91.0 (Wunsch Lukas): Charaktere auf der Koop-Karte – Timotheus bringt Spenden aufs gemeinsame Konto
export const koopBonus = (token, id, minuten) => rufen('idlechurch_koop_bonus', { p_token: token, p_id: id, p_minuten: minuten });
// Eigene Counter der Charaktere je Partie (pro Gerät): { partie, zeiten: { id: Startzeit ms } }
const ZEITEN = 'idlechurch_koop_zeiten';
export function koopZeitenLaden(partieId) {
  try {
    const z = JSON.parse(localStorage.getItem(ZEITEN) || 'null');
    if (z?.partie !== partieId || !z.zeiten || typeof z.zeiten !== 'object') return {};
    return Object.fromEntries(Object.entries(z.zeiten).filter(([, t]) => Number.isFinite(t) && t > 0));
  } catch { return {}; }
}
export function koopZeitenSpeichern(partieId, zeiten) {
  try { localStorage.setItem(ZEITEN, JSON.stringify({ partie: partieId, zeiten })); } catch { /* egal */ }
}
