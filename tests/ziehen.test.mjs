// ab 0.63.1 (Bug-Video Lukas): Fenster nach unten ziehen und loslassen machte das Fenster zum „Zurück“-Knopf,
// weil ziehen.js die Klasse 'zurueck' setzte und `.zurueck` (Knopf) global gestylt ist.
// Regel: Klassen, die ziehen.js auf das Fenster setzt, dürfen im CSS nur zusammen mit .blatt vorkommen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { elementeCss } from './hilfen.mjs';

test('ziehen.js: Klassen am Fenster kollidieren nicht mit globalen CSS-Regeln', () => {
  const js = readFileSync(new URL('../js/ansicht/karten/ziehen.js', import.meta.url), 'utf8');
  const klassen = new Set();
  for (const m of js.matchAll(/classList\.(?:add|remove|toggle)\(([^)]*)\)/g)) {
    for (const k of m[1].matchAll(/'([\w-]+)'/g)) klassen.add(k[1]);
  }
  assert.ok(klassen.size >= 3, 'Klassen in ziehen.js gefunden');
  const css = elementeCss().replace(/\/\*[\s\S]*?\*\//g, '');
  for (const k of klassen) {
    const fremd = new RegExp(`(^|[\\s,>+~{}(])\\.${k}(?![\\w-])`, 'm');
    assert.ok(!fremd.test(css), `.${k} steht im CSS ohne .blatt davor – Kollision mit einem anderen Element`);
    assert.ok(new RegExp(`\\.blatt\\.${k}(?![\\w-])`).test(css), `.blatt.${k} fehlt`);
  }
});
