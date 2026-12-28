// Musik und Sounds (ab 0.59.0): beide standardmäßig aus, Klangbild vollständig.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { MUSIK, SOUNDS, SOUND_DATEIEN } from '../design/klang.js';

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

test('Musikstücke und Sound-Dateien gibt es, Lautstärken im Rahmen', () => {
  for (const s of [...MUSIK.stuecke, ...SOUND_DATEIEN]) assert.ok(existsSync(new URL('../' + s, import.meta.url)), s);
  for (const [name, s] of Object.entries(SOUNDS)) {
    assert.ok(s.lagen.length > 0, name);
    for (const l of s.lagen) assert.ok((l.v ?? 1) > 0 && (l.v ?? 1) <= 1 && (l.r ?? 1) > 0, name);
  }
});

test('Ein Schalter für alles (DESERT): aus macht Sounds und Musik still, an holt die Musik nur zurück, wenn sie vorher lief', async () => {
  const daten = {}; globalThis.localStorage = { getItem: (k) => daten[k] ?? null, setItem: (k, v) => { daten[k] = v; } };
  globalThis.document = { hidden: false, addEventListener() {} }; globalThis.window = {}; globalThis.Audio = class { setAttribute() {} addEventListener() {} play() { return Promise.resolve(); } pause() {} };
  const { klangEinrichten } = await import('../js/system/klang.js'), k = klangEinrichten({ sounds: ['tipp', 'matchTreffer'] }), gemerkt = () => JSON.parse(daten.idlechurch_klang);
  assert.equal(k.tonAn(), false); k.tonUmschalten('matchTreffer'); assert.deepEqual(k.an(), { musik: false, sounds: true }); assert.equal(k.tonAn(), true);
  k.tonUmschalten(); assert.deepEqual(k.an(), { musik: false, sounds: false });
  k.musikUmschalten(); assert.equal(k.tonAn(), true, 'nur Musik an: Der Lautsprecher ist an'); k.tonUmschalten(); assert.deepEqual(k.an(), { musik: false, sounds: false }); assert.equal(gemerkt().musikVorher, true);
  k.tonUmschalten(); assert.deepEqual(k.an(), { musik: true, sounds: true });
});
