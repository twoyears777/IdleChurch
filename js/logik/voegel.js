// LOGIK: Vögel in der Spielwelt (ab 0.33.0, Wunsch Lukas „Das Vogel-Update“).
// Welche Art als Nächstes fliegt, wann, wie viele (Stare im Trupp) und das Entdecken (erstes Antippen einer Art).
// Entdeckte Arten stehen dauerhaft (überleben Prestige) als Liste von IDs in dauerhaft.voegel; der Erfolg
// „Entdeckte Vogelarten“ zählt deren Länge. Kein HTML, keine Texte, keine Farben. Werte: js/inhalte/voegel.js.
import { VOEGEL } from '../inhalte/voegel.js';

const IDS = new Set(VOEGEL.arten.map((a) => a.id));

export const VOGEL_ANZAHL = VOEGEL.arten.length;

export function vogelArt(id) {
  return VOEGEL.arten.find((a) => a.id === id) || null;
}

// Nächste Art nach Gewicht; dieselbe Art kommt nie zweimal hintereinander (letzte = id des vorigen Vogels).
export function vogelWaehlen(zufall = Math.random, letzte = null, arten = VOEGEL.arten) {
  const auswahl = arten.length > 1 ? arten.filter((a) => a.id !== letzte) : arten;
  const summe = auswahl.reduce((s, a) => s + Math.max(0, a.gewicht), 0);
  if (!(summe > 0)) return auswahl[0] || null;
  let r = zufall() * summe;
  for (const a of auswahl) {
    r -= Math.max(0, a.gewicht);
    if (r < 0) return a;
  }
  return auswahl[auswahl.length - 1];
}

// Wie viele Vögel dieser Art auf einmal fliegen (Stare: Trupp, sonst einer)
export function truppGroesse(art, zufall = Math.random) {
  if (!art?.trupp) return 1;
  const [min, max] = art.trupp;
  return Math.min(max, min + Math.floor(zufall() * (max - min + 1)));
}

// Pause bis zum nächsten Vogel in ms (erster = gleich nach dem Aufbau der Welt)
export function vogelPauseMs(erster = false, zufall = Math.random) {
  const [min, max] = erster ? VOEGEL.ersterSek : VOEGEL.abstandSek;
  return Math.round((min + zufall() * (max - min)) * 1000);
}

// Gespeicherte Liste lesbar halten: nur bekannte Arten, jede einmal, Reihenfolge des Entdeckens bleibt
export function voegelPruefen(liste) {
  if (!Array.isArray(liste)) return [];
  return [...new Set(liste.filter((id) => typeof id === 'string' && IDS.has(id)))];
}

// Beide Listen zusammen (Konto-Abgleich: entdeckte Vögel gehen beim Übernehmen eines Stands nicht verloren)
export function voegelVereinigen(a, b) {
  return voegelPruefen([...voegelPruefen(a), ...voegelPruefen(b)]);
}

export function istEntdeckt(dauerhaft, id) {
  return Array.isArray(dauerhaft?.voegel) && dauerhaft.voegel.includes(id);
}

export function entdeckteVoegel(dauerhaft) {
  return voegelPruefen(dauerhaft?.voegel).length;
}

// Erstes Antippen einer Art: in die Liste aufnehmen. Rückgabe: true = neu entdeckt
export function vogelEntdecken(dauerhaft, id) {
  if (!dauerhaft || !IDS.has(id)) return false;
  if (!Array.isArray(dauerhaft.voegel)) dauerhaft.voegel = [];
  if (dauerhaft.voegel.includes(id)) return false;
  dauerhaft.voegel.push(id);
  return true;
}
