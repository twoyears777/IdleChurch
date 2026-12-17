// SYSTEM: Umzug auf idlechurch.de (ab 1.9.0, Wunsch Lukas 17.12.2026) – Server-Aufrufe und Gerätespeicher.
// Server (werkzeuge/sql/supabase-1.9.0-umzug.sql): idlechurch_umzug_ablegen / _holen / _status. Merker auf dem Gerät:
//  - idlechurch_umzug_alt (alte Adresse): { code, schluessel, abgelegt, abgeholt, spaeterBis }
//  - idlechurch_umzug_neu (neue Adresse): { code, importiert, fertig }
// Keine Texte, kein HTML. Regeln: js/logik/umzug.js.
import { rufen } from './rangliste.js';
import { lokal } from '../logik/ablage.js';
import { paketBauen, paketLesen } from '../logik/umzug.js';

const ALT = 'idlechurch_umzug_alt';
const NEU = 'idlechurch_umzug_neu';
const WICHTIG = ['idlechurch_dauerhaft', 'idlechurch_lauf', 'idlechurch_zuletzt', 'idlechurch_konto']; // zuerst schreiben

function lesen(k) { try { return JSON.parse(lokal()?.getItem(k) || 'null'); } catch { return null; } }
function schreiben(k, w) { try { lokal()?.setItem(k, JSON.stringify(w)); return true; } catch { return false; } }

export const altMerker = () => lesen(ALT);
export const altMerkerSetzen = (w) => schreiben(ALT, { ...(lesen(ALT) || {}), ...w });
export const neuMerker = () => lesen(NEU);
export const neuMerkerSetzen = (w) => schreiben(NEU, w);
export const neuMerkerErgaenzen = (w) => schreiben(NEU, { ...(lesen(NEU) || {}), ...w });

// alle idlechurch_*-Einträge dieses Geräts → { key: text }
export function speicherEintraege(speicher = lokal()) {
  const e = {};
  try {
    for (let i = 0; i < (speicher?.length ?? 0); i++) {
      const k = speicher.key(i);
      if (k && k.startsWith('idlechurch_')) e[k] = speicher.getItem(k);
    }
  } catch { /* gesperrt */ }
  return e;
}

function schluessel() {
  const b = new Uint8Array(16);
  globalThis.crypto.getRandomValues(b);
  return [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
}

// Alte Adresse: aktuellen Gerätestand ablegen (gleicher Code wie beim letzten Mal, wenn es den noch gibt) → code | wirft
export async function ablegen() {
  const text = paketBauen(Object.entries(speicherEintraege()));
  if (!text) throw new Error('leer');
  const m = altMerker() || {};
  const s = m.schluessel || schluessel();
  const antwort = await rufen('idlechurch_umzug_ablegen', { p_daten: text, p_schluessel: s, p_code: m.code || null }, { warten: 20000 });
  if (!antwort?.code) throw new Error(antwort?.fehler || 'server');
  altMerkerSetzen({ code: antwort.code, schluessel: s, abgelegt: Date.now(), abgeholt: false });
  return antwort.code;
}

// Alte Adresse: wurde der Stand schon abgeholt? → true | false | null (unbekannt/offline)
export async function abgeholtPruefen(warten = 4000) {
  const m = altMerker();
  if (!m?.code || !m.schluessel) return null;
  try {
    const a = await rufen('idlechurch_umzug_status', { p_code: m.code, p_schluessel: m.schluessel }, { warten });
    if (typeof a?.abgeholt !== 'boolean') return null;
    if (a.abgeholt) altMerkerSetzen({ abgeholt: true });
    return a.abgeholt;
  } catch { return null; }
}

// Neue Adresse: Paket holen → { zeit, eintraege } | { fehler: 'unbekannt' | 'kaputt' } | wirft (offline)
export async function holen(code) {
  const a = await rufen('idlechurch_umzug_holen', { p_code: code }, { warten: 20000 });
  if (a?.fehler) return { fehler: a.fehler };
  return paketLesen(a?.daten) || { fehler: 'kaputt' };
}

// Neue Adresse: Paket auf dieses Gerät schreiben. Der bisherige Stand dieses Geräts (falls da) kommt nach
// idlechurch_rettung_vorher – „Spielstand retten“ bietet ihn an, falls er mehr Prestige hatte. → true | false
export function einspielen(eintraege, code, jetzt = Date.now(), speicher = lokal()) {
  if (!speicher) return false;
  const vorher = speicherEintraege(speicher);
  let alterStand = null;
  try {
    const d = JSON.parse(vorher.idlechurch_dauerhaft || 'null');
    if (d && typeof d === 'object') {
      alterStand = { lauf: JSON.parse(vorher.idlechurch_lauf || 'null'), dauerhaft: d, zuletzt: Number(JSON.parse(vorher.idlechurch_zuletzt || '0')) || 0 };
    }
  } catch { alterStand = null; }
  try {
    for (const k of Object.keys(vorher)) if (k !== NEU) speicher.removeItem(k);
    const reihe = [...WICHTIG.filter((k) => k in eintraege), ...Object.keys(eintraege).filter((k) => !WICHTIG.includes(k))];
    for (const k of reihe) {
      try { speicher.setItem(k, eintraege[k]); } catch (f) { if (WICHTIG.includes(k)) throw f; } // Rest darf fehlen (voll)
    }
    if (alterStand) { try { speicher.setItem('idlechurch_rettung_vorher', JSON.stringify(alterStand)); } catch { /* voll */ } }
    speicher.setItem(NEU, JSON.stringify({ code, importiert: jetzt, fertig: false }));
    return true;
  } catch {
    // Schreiben ging schief: alten Stand zurück, damit nichts verloren geht
    try { for (const [k, w] of Object.entries(vorher)) speicher.setItem(k, w); } catch { /* nichts mehr zu machen */ }
    return false;
  }
}
