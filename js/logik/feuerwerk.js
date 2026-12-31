// LOGIK: Silvester-Feuerwerk (ab 1.36.2) – läuft es gerade, wie lange bis zur nächsten Rakete. Kein HTML.
import { FEUERWERK } from '../inhalte/feuerwerk.js';

const zeit = (t) => new Date(t[0], t[1], t[2], t[3], t[4]).getTime(); // Gerätezeit
const bisEnde = (t) => zeit(t) + 60 * 1000 - 1; // Minute einschließlich

export function feuerwerkLaeuft(jetzt = Date.now(), F = FEUERWERK) {
  return jetzt >= zeit(F.von) && jetzt <= bisEnde(F.bis);
}

export function feuerwerkHaupt(jetzt = Date.now(), F = FEUERWERK) {
  return jetzt >= zeit(F.hauptVon) && jetzt <= bisEnde(F.hauptBis);
}

// Wartezeit bis zur nächsten Rakete (ms); zufall 0..1
export function feuerwerkAbstand(jetzt = Date.now(), zufall = Math.random(), F = FEUERWERK) {
  const [a, b] = feuerwerkHaupt(jetzt, F) ? F.hauptAbstandMs : F.abstandMs;
  return Math.round(a + zufall * (b - a));
}
