// LOGIK: Post von DESERT an die Kirche (ab 1.41.0, Finale der Rainbow-Karte): Siege gegen Bots und Runden mit genug echten Leuten
// legt DESERT hier ab, die Kirche holt sie ab (js/logik/ichbin.js). Eigener Schlüssel, weil beide Seiten ihren Spielstand selbst
// schreiben und sich sonst überschreiben würden. Eigene Datei, damit die Kirche nichts vom Match-Spiel laden muss.
import { merken, gemerkt, vergessen } from './ablage.js';
import { nichtNegativ } from './werte.js';

const SCHLUESSEL = 'idlechurch_ichbin_post';

export function finalePostLesen(speicher) {
  try {
    const p = JSON.parse(gemerkt(SCHLUESSEL, speicher) || 'null');
    return p && typeof p === 'object' ? { siege: Math.floor(nichtNegativ(p.siege)), dritt: p.dritt === true } : null;
  } catch { return null; }
}
export function finalePostMelden({ sieg = false, dritt = false }, speicher) {
  const p = finalePostLesen(speicher) || { siege: 0, dritt: false };
  merken(SCHLUESSEL, JSON.stringify({ siege: p.siege + (sieg ? 1 : 0), dritt: p.dritt || dritt }), speicher);
}
export const finalePostLeeren = (speicher) => vergessen(SCHLUESSEL, speicher);
