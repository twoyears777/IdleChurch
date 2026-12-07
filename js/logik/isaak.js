// LOGIK: Isaak – „Die Brunnen“ (ab 0.57.0, Wunsch Lukas, Idee Claude). Alle x Minuten ist ein Brunnen fertig (Countdown wie
// bei David in js/logik/zeitsegen.js, Abholen dort mit brunnenGraben). lauf.brunnen = gegrabene Brunnen im Durchlauf
// (Prestige setzt zurück). Jeder Brunnen: +prozent % Spenden für alle Ministries (in spiel.js → alleFaktor), der Brunnen
// Nr. `rehobot` zählt doppelt. Werte in js/inhalte/mitarbeiter/isaak.js. Kein HTML, keine Texte, keine Farben.
import { BESONDERE } from '../inhalte/mitarbeiter/index.js';
import { aktivesLevel } from './charakterauswahl.js';
import { familienFaktor } from './familie.js';

export const ISAAK = BESONDERE.find((c) => c.zeitBrunnen) || null;

// Werte eines Levels: { minuten, max, prozent }
export function brunnenWert(level, ma = ISAAK) {
  const l = ma?.zeitBrunnen;
  if (!l?.length) return null;
  return l[Math.min(Math.max((level || 1) - 1, 0), l.length - 1)];
}

export function brunnenAnzahl(zustand) {
  return Math.max(0, Math.floor(zustand?.lauf?.brunnen || 0));
}

// Wie viele Brunnen zählen (Rehobot doppelt)
export function brunnenGezaehlt(n, ma = ISAAK) {
  return n + (ma?.rehobot && n >= ma.rehobot ? 1 : 0);
}

// Sind alle Brunnen dieses Durchlaufs gegraben?
export function brunnenVoll(zustand, ma = ISAAK) {
  const lv = ma ? aktivesLevel(zustand, ma.id) : 0;
  return !!lv && brunnenAnzahl(zustand) >= brunnenWert(lv, ma).max;
}

// Bonus je Brunnen in Prozent (mit Familien-Bonus)
export function brunnenProzent(zustand, level, ma = ISAAK) {
  return brunnenWert(level, ma).prozent * familienFaktor(zustand, ma.id);
}

// Faktor auf die Spenden aller Ministries (1 = kein Isaak oder noch kein Brunnen)
export function brunnenFaktor(zustand) {
  if (!ISAAK) return 1;
  const lv = aktivesLevel(zustand, ISAAK.id);
  const n = brunnenAnzahl(zustand);
  if (!lv || !n) return 1;
  return 1 + brunnenGezaehlt(n) * brunnenProzent(zustand, lv) / 100;
}
