// Testlücken schließen: js/logik/ablage.js (sicherer Zugriff auf localStorage/sessionStorage)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lokal, sitzung, merken, vergessen, gemerkt } from '../js/logik/ablage.js';

function mitGlobal(name, beschreibung, f) {
  const alt = Object.getOwnPropertyDescriptor(globalThis, name);
  Object.defineProperty(globalThis, name, { ...beschreibung, configurable: true });
  try { return f(); } finally {
    if (alt) Object.defineProperty(globalThis, name, alt); else delete globalThis[name];
  }
}

test('lokal/sitzung: ohne Speicher → null', () => {
  mitGlobal('localStorage', { value: undefined, writable: true }, () => assert.equal(lokal(), null));
  mitGlobal('sessionStorage', { value: undefined, writable: true }, () => assert.equal(sitzung(), null));
});

test('lokal/sitzung: vorhandener Speicher wird erst beim Aufruf gelesen und zurückgegeben', () => {
  const l = { getItem() {} };
  const s = { getItem() {} };
  mitGlobal('localStorage', { value: l, writable: true }, () => assert.equal(lokal(), l));
  mitGlobal('sessionStorage', { value: s, writable: true }, () => assert.equal(sitzung(), s));
});

test('lokal/sitzung: wirft der Zugriff (SecurityError) → null statt Absturz', () => {
  const wirft = { get() { throw new Error('SecurityError'); } };
  mitGlobal('localStorage', wirft, () => assert.equal(lokal(), null));
  mitGlobal('sessionStorage', wirft, () => assert.equal(sitzung(), null));
});

test('merken/vergessen/gemerkt: schreiben, lesen, löschen', () => {
  const daten = new Map();
  const s = { setItem: (k, v) => daten.set(k, v), getItem: (k) => daten.get(k) ?? null, removeItem: (k) => daten.delete(k) };
  assert.equal(merken('a', '1', s), true);
  assert.equal(gemerkt('a', s), '1');
  assert.equal(vergessen('a', s), true);
  assert.equal(gemerkt('a', s), null);
});

test('merken/vergessen/gemerkt: Speicher null oder wirft → false/null statt Fehler', () => {
  const nein = () => { throw new Error('QuotaExceededError'); };
  for (const s of [null, { setItem: nein, getItem: nein, removeItem: nein }]) {
    assert.equal(merken('a', '1', s), false);
    assert.equal(vergessen('a', s), false);
    assert.equal(gemerkt('a', s), null);
  }
});
