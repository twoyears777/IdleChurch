// Musik und Sounds (ab 0.59.0): beide standardmäßig aus, Klangbild vollständig.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { MUSIK, SOUNDS } from '../design/klang.js';

test('Musik und Sounds sind ohne gemerkte Einstellung aus', async () => {
  const daten = {};
  globalThis.localStorage = { getItem: (k) => daten[k] ?? null, setItem: (k, v) => { daten[k] = v; } };
  const { klangEinstellungLesen } = await import('../js/system/klang.js');
  assert.deepEqual(klangEinstellungLesen(), { musik: false, sounds: false });
  daten.idlechurch_klang = '{"musik":true}';
  assert.deepEqual(klangEinstellungLesen(), { musik: true, sounds: false });
  daten.idlechurch_klang = 'kaputt';
  assert.deepEqual(klangEinstellungLesen(), { musik: false, sounds: false });
});

test('Musikstücke gibt es, Sounds sind leise', () => {
  for (const s of MUSIK.stuecke) assert.ok(existsSync(new URL('../' + s, import.meta.url)), s);
  for (const [name, s] of Object.entries(SOUNDS)) {
    assert.ok(s.toene.length > 0, name);
    for (const t of s.toene) assert.ok(t.v > 0 && t.v <= 0.15 && t.f > 20 && t.d > 0, name);
  }
});
