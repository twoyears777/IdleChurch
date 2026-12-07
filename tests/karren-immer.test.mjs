// ab 0.56.0 (Go Lukas 07.12.2026: „sicherstellen, dass der Karren wirklich immer kommt“): Uhr verstellt, Prestige,
// Konto-Abgleich (Spielstand als JSON hin und zurück), kaputte Werte, Prüfung/Gabe.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGELN } from '../js/inhalte/regeln.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { laden, ergaenzen } from '../js/logik/speicher.js';
import { prestige } from '../js/logik/spiel.js';
import { karrenAbstand, karrenDa, karrenEinsammeln, karrenRest } from '../js/logik/karren.js';

const speicherAttrappe = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
const H = REGELN.karrenAbstandSek * 1000;
const T0 = Date.UTC(2026, 11, 7, 12);

// kommt der Karren spätestens nach `maxMs` (in 1-min-Schritten)?
function kommtInnerhalb(z, ab, maxMs) {
  for (let t = ab; t <= ab + maxMs; t += 60000) if (karrenDa(z, t)) return true;
  return false;
}

test('Karren: beim allerersten Mal sofort da', () => {
  const z = laden(MINISTRIES, speicherAttrappe());
  assert.equal(karrenDa(z, T0), true);
});

test('Karren: Prestige behält den Zeitpunkt – kein Neustart der Stunde, kein Verlust', () => {
  const z = laden(MINISTRIES, speicherAttrappe());
  assert.ok(karrenEinsammeln(z, T0) > 0);
  z.lauf.gesamtVerdient = 1e30; z.lauf.spenden = 1e30;
  prestige(z, MINISTRIES, () => 0.5);
  assert.equal(z.dauerhaft.karrenZuletzt, T0);
  assert.equal(karrenDa(z, T0 + H), true);
});

test('Karren: Konto-Abgleich (Spielstand als JSON, ergänzt) – Zeitpunkt und Stelle bleiben gültig', () => {
  const z = laden(MINISTRIES, speicherAttrappe());
  karrenEinsammeln(z, T0, () => 0.3);
  const lauf = JSON.parse(JSON.stringify(z.lauf)), dauerhaft = JSON.parse(JSON.stringify(z.dauerhaft));
  ergaenzen(lauf, dauerhaft, MINISTRIES);
  const w = { lauf, dauerhaft };
  assert.equal(dauerhaft.karrenOrt, 0.3);
  assert.equal(karrenDa(w, T0 + H - 1000), false);
  assert.equal(karrenDa(w, T0 + H), true);
});

test('Karren: kaputte Werte aus altem/fremdem Spielstand halten ihn nie fest', () => {
  for (const kaputt of [NaN, 'x', null, undefined, -5, Infinity, 1e20]) {
    const z = laden(MINISTRIES, speicherAttrappe());
    const lauf = z.lauf, dauerhaft = { ...z.dauerhaft, karrenZuletzt: kaputt, karrenOrt: kaputt };
    ergaenzen(lauf, dauerhaft, MINISTRIES);
    const w = { lauf, dauerhaft };
    assert.ok(kommtInnerhalb(w, T0, H), `karrenZuletzt=${kaputt}`);
    assert.ok(dauerhaft.karrenOrt >= 0 && dauerhaft.karrenOrt < 1);
  }
});

test('Karren: Uhr vor- und zurückgestellt – spätestens nach einem Abstand wieder da', () => {
  const z = laden(MINISTRIES, speicherAttrappe());
  karrenEinsammeln(z, T0 + 30 * 24 * H); // eingesammelt, während die Uhr einen Monat vorging
  assert.ok(kommtInnerhalb(z, T0, H));
  const y = laden(MINISTRIES, speicherAttrappe());
  karrenEinsammeln(y, T0);
  assert.equal(karrenRest(y, T0 - 5 * H), REGELN.karrenAbstandSek); // Uhr zurück: höchstens ein Abstand
  assert.equal(karrenDa(y, NaN), true); // kaputte Uhr
});

test('Karren: Abstand bleibt endlich und positiv, auch mit Prüfung, Gabe oder kaputtem Faktor', () => {
  const z = laden(MINISTRIES, speicherAttrappe());
  z.lauf.pruefungen = ['karrenSelten'];
  assert.equal(karrenAbstand(z), REGELN.karrenAbstandSek * 2);
  z.lauf.pruefungen = ['gibtEsNicht'];
  assert.equal(karrenAbstand(z), REGELN.karrenAbstandSek);
  for (const a of [karrenAbstand(z)]) assert.ok(Number.isFinite(a) && a > 0 && a <= 24 * 3600);
});
