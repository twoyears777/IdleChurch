// Tests für die Balancing-Leitplanken (ab 1.8.0): Zielbänder gültig, Prüfung erkennt drinnen/draußen/fehlend.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ZIELE } from '../werkzeuge/balancing-ziele.mjs';
import { pruefen, wert } from '../werkzeuge/balancing-check.mjs';

test('Zielbänder: jedes hat Pfad, Text, Quelle und min < max', () => {
  assert.ok(ZIELE.length >= 10);
  for (const z of ZIELE) {
    assert.match(z.pfad, /^(viel|wenig|profi)\.(bloecke|passTag|karten|segenEin|segenAus)/, z.pfad);
    assert.ok(z.was && z.quelle, z.pfad);
    assert.ok(Number.isFinite(z.min) && Number.isFinite(z.max) && z.min < z.max, z.pfad);
  }
});

test('wert liest Block-Schlüssel mit Bindestrich und verschachtelte Pfade', () => {
  const d = { viel: { bloecke: { '11-20': 24 }, karten: { 14: { ministry: 8 } }, segenEin: 400 } };
  assert.equal(wert(d, 'viel.bloecke.11-20'), 24);
  assert.equal(wert(d, 'viel.karten.14.ministry'), 8);
  assert.equal(wert(d, 'viel.segenEin'), 400);
  assert.equal(wert(d, 'profi.segenEin'), undefined);
});

test('pruefen: im Band ok, außerhalb rot, fehlende Zahl rot', () => {
  const ziele = [{ pfad: 'viel.segenEin', min: 300, max: 500, was: 'a', quelle: 'b' }];
  assert.equal(pruefen({ viel: { segenEin: 400 } }, ziele)[0].ok, true);
  assert.equal(pruefen({ viel: { segenEin: 600 } }, ziele)[0].ok, false);
  assert.equal(pruefen({ viel: { segenEin: 300 } }, ziele)[0].ok, true);
  const f = pruefen({}, ziele)[0];
  assert.equal(f.ok, false); assert.equal(f.fehlt, true);
  assert.equal(pruefen({ viel: { segenEin: NaN } }, ziele)[0].ok, false);
});

test('pruefen: im Schnell-Lauf zählen fehlende Kennzahlen nicht als ROT, falsche schon', () => {
  const ziele = [{ pfad: 'viel.bloecke.31-45', min: 18, max: 30, was: 'a', quelle: 'b' }];
  assert.equal(pruefen({ viel: { bloecke: {} } }, ziele, true)[0].ok, true);
  assert.equal(pruefen({ viel: { bloecke: {} } }, ziele, false)[0].ok, false);
  assert.equal(pruefen({ viel: { bloecke: { '31-45': 40 } } }, ziele, true)[0].ok, false);
});
