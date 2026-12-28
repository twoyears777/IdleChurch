// ab 1.29.0: Notausgang, wenn das Handy DESERT beim Laden hart beendet (js/system/startwache.js)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { startVersuchen, startGelungen, HOECHSTENS, STARTS } from '../js/system/startwache.js';

const speicher = () => { const d = {}; return { d, getItem: (k) => d[k] ?? null, setItem: (k, v) => { d[k] = String(v); }, removeItem: (k) => { delete d[k]; } }; };

test('nach zwei gescheiterten Starts geht es in die Kirche, danach ist ein neuer Versuch erlaubt', () => {
  const s = speicher();
  for (let i = 0; i < HOECHSTENS; i++) assert.equal(startVersuchen(s), true);
  assert.equal(startVersuchen(s), false); assert.equal(s.d[STARTS], undefined); assert.equal(startVersuchen(s), true);
});
test('ein gelungener Start setzt zurück; kaputter oder gesperrter Speicher sperrt niemanden aus', () => {
  const s = speicher();
  for (let i = 0; i < 9; i++) { assert.equal(startVersuchen(s), true); startGelungen(s); }
  s.d[STARTS] = 'Quatsch'; assert.equal(startVersuchen(s), true);
  assert.equal(startVersuchen(null), true);
});
test('start.js fragt die Startwache, match.js meldet den gelungenen Start', () => {
  const lies = (d) => readFileSync(new URL(`../js/${d}`, import.meta.url), 'utf8');
  assert.match(lies('start.js'), /startVersuchen\(\)/); assert.match(lies('match.js'), /menueSteht\(\)/); assert.match(lies('match.js'), /startGelungen\(\)/);
});
