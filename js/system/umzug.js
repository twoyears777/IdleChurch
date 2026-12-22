// SYSTEM: Umzug auf idlechurch.de (ab 1.9.0, Wunsch Lukas 17.12.2026) – Server-Aufrufe und Gerätespeicher.
// Server (werkzeuge/sql/supabase-1.9.0-umzug.sql): idlechurch_umzug_ablegen / _holen / _status. Merker auf dem Gerät:
//  - idlechurch_umzug_alt (alte Adresse): { code, schluessel, abgelegt, abgeholt, angekommen, spaeterBis }
//  - idlechurch_umzug_neu (neue Adresse): { code, importiert, fertig, gemeldet, dank, neu }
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
  altMerkerSetzen({ code: antwort.code, schluessel: s, abgelegt: Date.now(), abgeholt: false, angekommen: !!(m.angekommen && m.code === antwort.code) });
  return antwort.code;
}

// Alte Adresse: wurde der Stand schon abgeholt / ist er in der neuen App angekommen (ab 1.9.2)?
// → { abgeholt, angekommen } | null (unbekannt/offline). Merkt beides im Merker.
export async function abgeholtPruefen(warten = 4000) {
  const m = altMerker();
  if (!m?.code || !m.schluessel) return null;
  try {
    const a = await rufen('idlechurch_umzug_status', { p_code: m.code, p_schluessel: m.schluessel }, { warten });
    if (typeof a?.abgeholt !== 'boolean') return null;
    const angekommen = a.angekommen === true;
    altMerkerSetzen({ abgeholt: a.abgeholt || angekommen, angekommen });
    return { abgeholt: a.abgeholt || angekommen, angekommen };
  } catch { return null; }
}

// Neue Adresse: Stand ist in der neuen App (bzw. am Computer) angekommen → alte Seite darf „Umzug geschafft“ sagen (ab 1.9.2)
// → true (erledigt, auch bei unbekanntem Code) | false (offline)
export async function angekommenMelden(code) {
  if (!code) return false;
  try { const a = await rufen('idlechurch_umzug_angekommen', { p_code: code }, { warten: 8000 }); return !!(a?.ok || a?.fehler); } catch { return false; } // offline: nächster Start nochmal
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
    let dank = false; // ab 1.9.2: Dankeschön-Segen gab es auf diesem Gerät schon → nicht nochmal
    try { dank = !!JSON.parse(vorher[NEU] || 'null')?.dank; } catch { dank = false; }
    speicher.setItem(NEU, JSON.stringify({ code, importiert: jetzt, fertig: false, ...(dank ? { dank } : {}) }));
    return true;
  } catch {
    // Schreiben ging schief: alten Stand zurück, damit nichts verloren geht
    // ab 1.13.0 (Stabilitäts-Check): erst halb eingespielte neue Einträge entfernen (sonst bliebe ein halber Stand liegen)
    try { for (const k of Object.keys(speicherEintraege(speicher))) if (!(k in vorher)) speicher.removeItem(k); } catch { /* Speicher nicht lesbar: trotzdem unten den alten Stand zurückschreiben */ }
    try { for (const [k, w] of Object.entries(vorher)) speicher.setItem(k, w); } catch { /* nichts mehr zu machen */ }
    return false;
  }
}
