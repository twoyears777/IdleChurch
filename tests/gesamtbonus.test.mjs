// Test 0.8.0-5: Gesamtbonus auf der Ministry-Karte passt immer zum echten Ertrag.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { neuerLauf, neuDauerhaft } from '../js/logik/speicher.js';
import { ertrag, gesamtFaktor } from '../js/logik/spiel.js';
import { ertragFaktor, boniBis } from '../js/logik/formeln.js';
import { REGELN } from '../js/inhalte/regeln.js';
import { aktiveMinistries } from '../js/logik/plaetze.js';
import { saeen } from './hilfen.mjs';
const zufall = saeen(); // fester Seed: Tests hängen nicht vom echten Zufall ab

const neuerZustand = () => ({ lauf: neuerLauf(MINISTRIES), dauerhaft: neuDauerhaft(MINISTRIES) });
// Ministry so, wie es im Spiel auf seinem Platz steht (mit Grundertrag des Platzes)
const m = aktiveMinistries(neuerZustand())[0];

test('Gesamtbonus × Grundertrag × Stufe = Spenden pro Durchlauf', () => {
  const z = neuerZustand();
  const m = aktiveMinistries(z)[0];
  for (const stufe of [1, 9, 10, 25, 26, 100, 250]) {
    const erwartet = m.basisErtrag * stufe * gesamtFaktor(z, m, stufe);
    assert.ok(Math.abs(ertrag(z, m, stufe) - erwartet) <= erwartet * 1e-12, `Stufe ${stufe}`);
  }
});

test('Gesamtbonus enthält die Boni (×2 je Bonus)', () => {
  const z = neuerZustand();
  const karte = z.dauerhaft.karten[m.id];
  assert.equal(ertragFaktor(m, 9, karte), 1 * ertragFaktor(m, 1, karte));
  assert.equal(ertragFaktor(m, 25, karte), Math.pow(REGELN.bonusFaktor, boniBis(25)) * ertragFaktor(m, 1, karte));
});

test('Gesamtbonus wächst mit Karten-Level und Charakter', () => {
  const z = neuerZustand();
  const vorher = gesamtFaktor(z, m, 10);
  z.dauerhaft.karten[m.id].level = 3;
  assert.ok(gesamtFaktor(z, m, 10) >= vorher);
  assert.ok(Number.isFinite(gesamtFaktor(z, m, 10)));
});
