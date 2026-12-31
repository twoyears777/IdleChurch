import test from 'node:test';
import assert from 'node:assert/strict';
import { feuerwerkLaeuft, feuerwerkHaupt, feuerwerkAbstand } from '../js/logik/feuerwerk.js';
import { FEUERWERK } from '../js/inhalte/feuerwerk.js';

test('Feuerwerk: nur 31.12.2026 bis 1.1.2027 23:59 (Gerätezeit), um Mitternacht dichter', () => {
  assert.equal(feuerwerkLaeuft(new Date(2026, 11, 30, 23, 59).getTime()), false);
  assert.equal(feuerwerkLaeuft(new Date(2026, 11, 31, 20, 0).getTime()), true);
  assert.equal(feuerwerkLaeuft(new Date(2027, 0, 1, 23, 59, 59).getTime()), true);
  assert.equal(feuerwerkLaeuft(new Date(2027, 0, 2, 0, 0).getTime()), false);
  const mitternacht = new Date(2027, 0, 1, 0, 5).getTime();
  assert.equal(feuerwerkHaupt(mitternacht), true);
  assert.ok(feuerwerkAbstand(mitternacht, 1) <= FEUERWERK.hauptAbstandMs[1]);
  assert.ok(feuerwerkAbstand(new Date(2026, 11, 31, 20, 0).getTime(), 0) >= FEUERWERK.abstandMs[0]);
});
