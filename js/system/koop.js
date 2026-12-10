// SYSTEM: Server-Aufrufe des Koop-Multiplayers (ab 0.88.0, Wunsch Lukas). RPCs in werkzeuge/sql/supabase-0.88.0-koop.sql,
// nur mit Sitzungs-Token (eingeloggt). Antworten: { ok, partie } | { fehler, partie? } | Lesen: { jetzt, partie, warten }.
// Netzfehler werfen (der Aufrufer zeigt „Keine Verbindung“).
import { rufen } from './rangliste.js';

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
export async function koopRanglisteLesen(token, anzahl) {
  const liste = await rufen('idlechurch_koop_rangliste', { p_token: token || null, p_anzahl: anzahl });
  return Array.isArray(liste) ? liste : [];
}
