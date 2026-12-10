// LOGIK: Spiel teilen (ab 0.83.0, Wunsch Lukas 10.12.2026). Kein HTML, kein Netz, kein localStorage.
// Stand je Gerät (gemerkt in js/system/teilen.js): { kam, konto, offen } –
//  kam   = dieses Gerät hat das Spiel einmal über einen geteilten Link geöffnet (einmal gezählt)
//  konto = daraus wurde schon ein neues Konto gezählt (einmal)
//  offen = Zählungen, die noch an den Server müssen (z. B. offline)
import { TEILEN } from '../inhalte/teilen.js';

const ARTEN = new Set(TEILEN.arten);

export function teilenStandPruefen(roh) {
  const r = roh && typeof roh === 'object' && !Array.isArray(roh) ? roh : {};
  const offen = Array.isArray(r.offen) ? r.offen.filter((a) => ARTEN.has(a)).slice(0, TEILEN.offenMax) : [];
  return { kam: r.kam === true, konto: r.konto === true, offen };
}

// Link zum Verschicken (mit Kennzeichen)
export function teilenLink(basis = TEILEN.link) {
  const { name, wert } = TEILEN.kennzeichen;
  return `${basis}${basis.includes('?') ? '&' : '?'}${encodeURIComponent(name)}=${encodeURIComponent(wert)}`;
}

// suche = location.search. true, wenn die Seite über einen geteilten Link geöffnet wurde
export function istTeilenLink(suche) {
  try { return new URLSearchParams(suche || '').get(TEILEN.kennzeichen.name) === TEILEN.kennzeichen.wert; } catch { return false; }
}

// Adresse ohne Kennzeichen (damit Neuladen/Homebildschirm nicht nochmal zählt); andere Parameter bleiben
export function ohneKennzeichen(suche) {
  const p = new URLSearchParams(suche || '');
  p.delete(TEILEN.kennzeichen.name);
  const rest = p.toString();
  return rest ? '?' + rest : '';
}

function merken(stand, art) {
  if (stand.offen.length >= TEILEN.offenMax) return stand;
  return { ...stand, offen: [...stand.offen, art] };
}

// Start über einen geteilten Link: nur beim ersten Mal je Gerät zählen
export function linkGeoeffnet(stand, suche) {
  if (stand.kam || !istTeilenLink(suche)) return stand;
  return merken({ ...stand, kam: true }, 'geoeffnet');
}

// Neues Konto registriert (nicht: Einloggen): zählt nur, wenn das Gerät über einen Link kam, und nur einmal
export function kontoErstellt(stand) {
  if (!stand.kam || stand.konto) return stand;
  return merken({ ...stand, konto: true }, 'konto');
}

// art = 'geteilt' (Teilen-Menü abgeschlossen) oder 'kopiert' (Link in die Zwischenablage)
export function verschickt(stand, art) {
  return art === 'geteilt' || art === 'kopiert' ? merken(stand, art) : stand;
}

// eine gesendete Zählung austragen
export function gemeldet(stand, art) {
  const i = stand.offen.indexOf(art);
  if (i < 0) return stand;
  return { ...stand, offen: [...stand.offen.slice(0, i), ...stand.offen.slice(i + 1)] };
}
