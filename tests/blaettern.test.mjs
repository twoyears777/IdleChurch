// ab 1.46.0: zwischen den großen Karten wischen (Feedback #32)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { amRand, albumReihenfolge, blaetterNachbar, blaetterRichtung } from '../js/ansicht/karten/blaettern.js';

test('Blättern: nächste und vorige Karte, am Ende ist Schluss', () => {
  const liste = ['a', 'b', 'c'];
  assert.equal(blaetterNachbar(liste, 'a', 1), 'b');
  assert.equal(blaetterNachbar(liste, 'c', -1), 'b');
  assert.equal(blaetterNachbar(liste, 'c', 1), null);
  assert.equal(blaetterNachbar(liste, 'a', -1), null);
  assert.equal(blaetterNachbar(liste, 'fremd', 1), null);
  assert.equal(blaetterNachbar(null, 'a', 1), null, 'nicht aus der Sammlung geöffnet');
});

test('Blättern: weit oder schnell genug, sonst zurückfedern', () => {
  assert.equal(blaetterRichtung(-200, 900, 390), 1);
  assert.equal(blaetterRichtung(200, 900, 390), -1);
  assert.equal(blaetterRichtung(-45, 80, 390), 1, 'kurzer schneller Wisch');
  assert.equal(blaetterRichtung(-45, 900, 390), 0);
  assert.equal(blaetterRichtung(-10, 5, 390), 0);
});

test('Blättern: am Bildschirmrand gehört die Geste dem Handy', () => {
  assert.ok(amRand(5, 390) && amRand(385, 390));
  assert.ok(!amRand(60, 390));
});

test('Blättern: Reihenfolge = sichtbare Kacheln, jede Karte nur einmal', () => {
  const blatt = { querySelectorAll: (w) => (w === '[data-karte-charakter]' ? ['x', 'y', 'x'].map((k) => ({ dataset: { karteCharakter: k } })) : []) };
  assert.deepEqual(albumReihenfolge(blatt, 'charakter'), ['x', 'y']);
  assert.deepEqual(albumReihenfolge(blatt, 'ministry'), []);
});
