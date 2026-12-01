// LOGIK: Truhen im Shop (ab 0.8.0) – mit Segen kaufen, Karten und ggf. Spenden bekommen.
// Kein HTML, keine Texte, keine Farben. Werte in js/inhalte/truhen.js.
import { TRUHEN, KOLLEKTEN_KORB } from '../inhalte/truhen.js';
import { zufallsKarten, kartenGeben, sammelbareKarten, truhenKarten } from './karten.js';
import { ertragGesamtProSekunde } from './spiel.js';
import { aktiveMinistries } from './plaetze.js';
import { eventTruhe } from './events.js';
import { kartenStand } from './karten.js';

// Truhen im Shop: die festen und, solange ein Event läuft, dessen Truhe (ab 0.24.0, Weihnachts-Truhe)
export function shopTruhen(jetzt = Date.now()) {
  const e = eventTruhe(jetzt);
  return e ? [...TRUHEN, e] : TRUHEN;
}

export function truheFuer(id) {
  return shopTruhen().find((t) => t.id === id) || null;
}

export function kannTruheKaufen(zustand, truhe) {
  return !!truhe && zustand.dauerhaft.segen >= truhe.preisSegen && sammelbareKarten(zustand).length > 0;
}

// Kollekten-Korb bereit? (Punkt am Shop-Symbol)
// Ab 0.21.0 (Wunsch Lukas): bezahlbare Truhen lösen keinen Punkt mehr aus – wer auf höhere Kisten spart, hätte ihn immer.
export function etwasImShop(zustand, jetzt = Date.now()) {
  return korbBereit(zustand, jetzt);
}

// ---------- Kollekten-Korb (ab 0.8.0-2): einmal pro Stunde gratis ----------
// dauerhaft.korbZuletzt = Zeitpunkt (ms) des letzten Abholens, 0 = noch nie (dann sofort bereit).
// Sekunden bis zum nächsten Korb (0 = bereit). Steht die Uhr des Geräts zurück, wartet man höchstens eine Stunde.
export function korbWartezeit(zustand, jetzt, korb = KOLLEKTEN_KORB) {
  const abstand = korb.abstandMinuten * 60;
  const zuletzt = zustand.dauerhaft.korbZuletzt || 0;
  if (!zuletzt) return 0;
  const rest = (zuletzt - jetzt) / 1000 + abstand;
  return Math.min(Math.max(rest, 0), abstand);
}

export function korbBereit(zustand, jetzt, korb = KOLLEKTEN_KORB) {
  return korbWartezeit(zustand, jetzt, korb) <= 0 && sammelbareKarten(zustand).length > 0;
}

// Abholen. Rückgabe: { karten: [{ art, id, anzahl }], segen } oder null
// zufall: erst die Karten, dann der Segen
export function korbAbholen(zustand, jetzt, zufall = Math.random, korb = KOLLEKTEN_KORB) {
  if (!korbBereit(zustand, jetzt, korb)) return null;
  zustand.dauerhaft.korbZuletzt = jetzt;
  // ab 0.9.0-7: mit kleiner Chance auch seltene Karten (korb.selteneChance)
  const karten = kartenGeben(zustand, truhenKarten(zustand, korb.karten, korb.selteneChance || 0, zufall));
  const spanne = korb.segenMax - korb.segenMin + 1;
  const segen = korb.segenMin + Math.min(spanne - 1, Math.floor(zufall() * spanne));
  zustand.dauerhaft.segen += segen;
  return { karten, segen };
}

// Kaufen und öffnen. Rückgabe: { karten: [{ art, id, anzahl, neu }], spenden } oder null
// Truhen mit selteneChance (ab 0.8.0-3, Eisentruhe) können seltene Karten enthalten, ab 0.20.0 die Silbertruhe auch ultra seltene.
export function truheKaufen(zustand, truhe, zufall = Math.random) {
  if (!kannTruheKaufen(zustand, truhe)) return null;
  zustand.dauerhaft.segen -= truhe.preisSegen;
  const gezogen = truhe.eventChance ? eventTruhenKarten(zustand, truhe, zufall)
    : truhenKarten(zustand, truhe.karten, truhe.selteneChance || 0, zufall, truhe.sehrSelteneChance || 0, truhe.ultraSelteneChance || 0);
  const karten = kartenGeben(zustand, gezogen);
  let spenden = 0;
  if (zufall() < truhe.spendenChance) {
    spenden = ertragGesamtProSekunde(zustand, aktiveMinistries(zustand)) * truhe.spendenMinuten * 60;
    zustand.lauf.spenden += spenden;
  }
  return { karten, spenden };
}

// Event-Truhe (ab 0.24.0, Weihnachts-Truhe): je Karte eventChance auf einen Event-Charakter (nach eventGewichte,
// ohne Karten auf dem höchsten Level), sonst wie eine normale Truhe mit denselben Selten-Chancen.
export function eventTruhenKarten(zustand, truhe, zufall = Math.random) {
  const karten = [];
  for (let i = 0; i < truhe.karten; i++) {
    const offen = Object.entries(truhe.eventGewichte || {}).filter(([id]) => !kartenStand(zustand, 'charakter', id)?.hoechstes);
    if (offen.length && zufall() < truhe.eventChance) {
      const summe = offen.reduce((s, [, g]) => s + g, 0);
      let w = zufall() * summe;
      const treffer = offen.find(([, g]) => (w -= g) < 0) || offen[offen.length - 1];
      karten.push({ art: 'charakter', id: treffer[0] });
    } else karten.push(...truhenKarten(zustand, 1, truhe.selteneChance || 0, zufall, truhe.sehrSelteneChance || 0, truhe.ultraSelteneChance || 0));
  }
  return karten;
}
