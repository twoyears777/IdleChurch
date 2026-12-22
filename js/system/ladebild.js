// SYSTEM: gewählter Ladebildschirm (ab 1.0.0, Wunsch Lukas: Belohnung des Mini-Events „Die Dreieinigkeit“).
// Gemerkt in localStorage 'idlechurch_laden' ('' = Standard), gelesen von js/system/laden.js (klassisches Skript, vor den Modulen).
import { merken, vergessen } from '../logik/ablage.js';

const SCHLUESSEL = 'idlechurch_laden';

export function ladebild() {
  try { return localStorage.getItem(SCHLUESSEL) || ''; } catch { return ''; }
}
export function ladebildSetzen(id) {
  if (id) merken(SCHLUESSEL, id);
  else vergessen(SCHLUESSEL);
}
