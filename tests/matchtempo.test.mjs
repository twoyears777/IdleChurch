// Tests (ab 1.28.0): DESERT auf schwachen Handys – Tempo-Wächter (js/logik/matchtempo.js), Schriftkontur auf alten Samsung-Browsern. Läuft mit: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mitte, schnitt, tempoWaechter } from '../js/logik/matchtempo.js';
import { MATCH_BILD } from '../design/match.js';
const lies = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const W = () => tempoWaechter({ ...MATCH_BILD.tempo, stufen: MATCH_BILD.schaerfe.length });
const laufen = (w, ms, n = MATCH_BILD.tempo.bilder) => { const o = []; for (let i = 0; i < n; i++) { const s = w.bild(typeof ms === 'function' ? ms(i) : ms); if (s !== null) o.push(s); } return o; };

test('Flüssiges Handy: bleibt scharf, einzelne Hänger und Pausen ändern nichts', () => {
  const w = W(); assert.deepEqual(laufen(w, 16.7, 600), []); assert.deepEqual(laufen(w, (i) => (i % 10 ? 16.7 : 120), 600), []); assert.deepEqual(laufen(w, 5000, 200), []); assert.equal(mitte([]), 0);
});
test('Schwacher Grafikchip: Stufe für Stufe gröber, bis es passt', () => {
  const w = W(); assert.deepEqual(laufen(w, 50), [1]); assert.deepEqual(laufen(w, 33), [2]); assert.deepEqual(laufen(w, 22, 600), []);
});
test('Gemischte Bildzeiten (33 und 50 ms): gröber ist spürbar besser, also bleibt es dabei, auch wenn der mittlere Wert gleich aussieht', () => { // gemessen 28.12.2026, Prozessor 4-fach gebremst
  const w = W(), a = (i) => (i % 9 < 4 ? 50 : 33.3), b = (i) => (i % 9 < 1 ? 50 : i % 9 < 6 ? 33.3 : 16.7), n = MATCH_BILD.tempo.bilder;
  assert.equal(mitte(Array.from({ length: n }, (_, i) => a(i))), mitte(Array.from({ length: n }, (_, i) => b(i)))); assert.equal(schnitt([]), 0);
  assert.deepEqual(laufen(w, 60), [1]); assert.deepEqual(laufen(w, a), [2]); assert.deepEqual(laufen(w, b, 600), []);
});
test('Stromsparmodus (feste 30 Bilder): eine Stufe probiert, bringt nichts, wieder scharf und dabei bleibt es', () => {
  const w = W(); assert.deepEqual(laufen(w, 33.3), [1]); assert.deepEqual(laufen(w, 33.3), [0]); assert.deepEqual(laufen(w, 33.3, 600), []);
});
test('Alte Samsung-Browser: jede Schrift mit Kontur in DESERT und in der Ankündigung hat dort den Ersatz aus Schatten', () => {
  for (const [d, wurzel] of [['design/elemente-17t-match.css', 'mt-'], ['design/elemente-17u-ankuendigung.css', 'ma-']]) {
    const css = lies(d).replace(/\/\*[\s\S]*?\*\//g, ''), ersatz = [...css.matchAll(/\.ohne-paint-order[^{]*:is\(([^)]*)\) \{ text-shadow/g)].map((m) => m[1]).join(', ');
    const mit = [...css.matchAll(/([^{}]+)\{[^{}]*-webkit-text-stroke: /g)].map((m) => m[1].trim()).filter((s) => s.includes(wurzel)); assert.ok(mit.length > 4, d);
    for (const s of mit) assert.ok(ersatz.includes(s.replace(/^\.ma /, '')) , `${d}: ${s} fehlt bei .ohne-paint-order`);
  }
});
