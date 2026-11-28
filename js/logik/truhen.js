// LOGIK: Truhen im Shop (ab 0.8.0) – mit Segen kaufen, Karten und ggf. Spenden bekommen.
// Kein HTML, keine Texte, keine Farben. Werte in js/inhalte/truhen.js.
import { TRUHEN } from '../inhalte/truhen.js';
import { zufallsKarten, kartenGeben, sammelbareKarten } from './karten.js';
import { ertragGesamtProSekunde } from './spiel.js';
import { aktiveMinistries } from './plaetze.js';

export function truheFuer(id) {
  return TRUHEN.find((t) => t.id === id) || null;
}

export function kannTruheKaufen(zustand, truhe) {
  return !!truhe && zustand.dauerhaft.segen >= truhe.preisSegen && sammelbareKarten(zustand).length > 0;
}

// Irgendeine Truhe bezahlbar? (Punkt am Shop-Symbol)
export function etwasImShop(zustand) {
  return TRUHEN.some((t) => kannTruheKaufen(zustand, t));
}

// Kaufen und öffnen. Rückgabe: { karten: [{ art, id, anzahl }], spenden } oder null
export function truheKaufen(zustand, truhe, zufall = Math.random) {
  if (!kannTruheKaufen(zustand, truhe)) return null;
  zustand.dauerhaft.segen -= truhe.preisSegen;
  const karten = kartenGeben(zustand, zufallsKarten(zustand, truhe.karten, zufall));
  let spenden = 0;
  if (zufall() < truhe.spendenChance) {
    spenden = ertragGesamtProSekunde(zustand, aktiveMinistries(zustand)) * truhe.spendenMinuten * 60;
    zustand.lauf.spenden += spenden;
  }
  return { karten, spenden };
}
