// Testlücken schließen: js/logik/ablage.js (sicherer Zugriff auf localStorage/sessionStorage)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lokal, sitzung } from '../js/logik/ablage.js';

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
