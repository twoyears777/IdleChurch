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
test('Stromsparmodus (feste 30 Bilder): beide Stufen probiert, bringt nichts, wieder scharf; nächste Runde noch einmal, dann ist Ruhe', () => {
  const w = W(); for (let r = 0; r < 2; r++) { assert.equal(w.neueRunde(), null); assert.deepEqual(laufen(w, 33.3, 600), [1, 2, 0]); assert.equal(w.stufe, 0); }
  assert.equal(w.neueRunde(), null); assert.deepEqual(laufen(w, 33.3, 600), []);
});
test('Erst die zweite Stufe hilft: auch die wird probiert (ab 1.29.0)', () => {
  const w = W(), stufen = [33.3, 33.3, 16.7]; let s = 0; const o = []; for (let i = 0; i < 900; i++) { const n = w.bild(stufen[s]); if (n !== null) o.push(s = n); } assert.deepEqual(o, [1, 2]); assert.equal(w.stufe, 2);
});
test('Kurzer Durchhänger: nach einer glatten Runde wieder schärfer, höchstens zweimal; ein wirklich schwaches Handy bleibt am Ende grob', () => {
  const w = W(); assert.deepEqual(laufen(w, 44), [1]); laufen(w, 16.7, 900); const vorher = w.stufe; assert.ok(vorher > 0); assert.equal(w.neueRunde(), null, 'in dieser Runde hat es geruckelt');
  laufen(w, 16.7, 900); assert.equal(w.neueRunde(), vorher - 1); laufen(w, 16.7, 900);
  const x = W(), zeit = [40, 30, 16.7]; let s = 0, wechsel = 0; for (let r = 0; r < 6; r++) { const n = x.neueRunde(); if (n !== null) { s = n; wechsel++; } for (let i = 0; i < 1500; i++) { const k = x.bild(zeit[s]); if (k !== null) s = k; } assert.equal(s, 2); } assert.equal(wechsel, 2);
});
test('Die Stufe gilt erst nach der Probe, dann ohne weiteren Wechsel: js/match.js merkt sie sich deshalb unabhängig davon', () => {
  const w = W(), zeit = [40, 16.7]; let s = 0; const stand = []; for (let i = 0; i < 600; i++) { const n = w.bild(zeit[s]); if (n !== null) { s = n; stand.push(['Wechsel', w.stufe]); } else if (stand.length === 1 && w.stufe) stand.push(['behalten', w.stufe]); }
  assert.deepEqual(stand, [['Wechsel', 0], ['behalten', 1]]); assert.match(readFileSync(new URL('../js/match.js', import.meta.url), 'utf8'), /if \(tempo\.stufe === schaerfeGemerkt\) return;/);
});
test('Sehr langsam: nach 2,5 s statt erst nach 60 Bildern, und die Stufe vom letzten Mal gilt gleich', () => {
  const w = W(); assert.deepEqual(laufen(w, 200, 13), [1]); const y = tempoWaechter({ ...MATCH_BILD.tempo, stufen: MATCH_BILD.schaerfe.length }, 2); assert.equal(y.stufe, 2); assert.equal(tempoWaechter({ ...MATCH_BILD.tempo, stufen: 3 }, NaN).stufe, 0);
});
test('Alte Samsung-Browser: jede Schrift mit Kontur in DESERT und in der Ankündigung hat dort den Ersatz aus Schatten', () => {
  for (const [d, wurzel] of [['design/elemente-17t-match.css', 'mt-'], ['design/elemente-17u-ankuendigung.css', 'ma-']]) {
    const css = lies(d).replace(/\/\*[\s\S]*?\*\//g, ''), ersatz = [...css.matchAll(/([^{}]*)\{ text-shadow: var\(--umriss-em\)/g)].map((m) => m[1]).filter((t) => t.includes('.ohne-paint-order')).join(', '); assert.doesNotMatch(css, /:is\(/, d + ': Samsung Internet 14 kennt :is() nicht');
    const mit = [...css.matchAll(/([^{}]+)\{[^{}]*-webkit-text-stroke: /g)].map((m) => m[1].trim()).filter((s) => s.includes(wurzel)); assert.ok(mit.length > 4, d);
    for (const s of mit) assert.ok(ersatz.includes(s.replace(/^\.ma /, '')) , `${d}: ${s} fehlt bei .ohne-paint-order`);
  }
});
