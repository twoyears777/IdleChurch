// 0.31.0: Android-Kompatibilität – die Lücke unter der Leiste wird nur auf dem iPhone ausgeglichen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lueckeBerechnen, ohnePaintOrder } from '../js/system/bildschirm.js';
import { saeen } from './hilfen.mjs';
const zufall = saeen(); // fester Seed: Tests hängen nicht vom echten Zufall ab

test('Lücke unten: iPhone-App gleicht kleine Lücken aus, große nicht', () => {
  const iphone = { iosApp: true, hochformat: true, grenze: 40 };
  assert.equal(lueckeBerechnen({ ...iphone, bildschirmHoehe: 844, fensterHoehe: 810 }), 34);
  assert.equal(lueckeBerechnen({ ...iphone, bildschirmHoehe: 844, fensterHoehe: 844 }), 0);
  assert.equal(lueckeBerechnen({ ...iphone, bildschirmHoehe: 844, fensterHoehe: 797 }), 0); // 47 > Grenze
  assert.equal(lueckeBerechnen({ ...iphone, hochformat: false, bildschirmHoehe: 844, fensterHoehe: 810 }), 0);
});

test('Lücke unten: Android bleibt bei 0 (Samsung A40/A16 mit Gestensteuerung)', () => {
  const android = { iosApp: false, hochformat: true, grenze: 40 };
  assert.equal(lueckeBerechnen({ ...android, bildschirmHoehe: 780, fensterHoehe: 756 }), 0); // A40: nur Statusleiste 24
  assert.equal(lueckeBerechnen({ ...android, bildschirmHoehe: 854, fensterHoehe: 824 }), 0); // A16: Statusleiste 30
});

test('Lücke unten: Android-Homebildschirm-App zählt nicht als iPhone-App', () => {
  const code = readFileSync(new URL('../js/system/bildschirm.js', import.meta.url), 'utf8');
  const koerper = /function alsHomebildschirmApp\(\) \{([\s\S]*?)\n\}/.exec(code)[1];
  assert.ok(!/display-mode/.test(koerper), 'display-mode: standalone trifft auch Android');
  assert.match(koerper, /navigator\.standalone === true/);
});

test('Text-Kontur: ältere Android-Browser bekommen den Ersatz, iPhone und neue nicht', () => {
  assert.equal(ohnePaintOrder('Mozilla/5.0 (Linux; Android 11; SM-A405FN) SamsungBrowser/22.0 Chrome/111.0.0.0 Mobile Safari/537.36'), true);
  assert.equal(ohnePaintOrder('Mozilla/5.0 (Linux; Android 14; SM-A165F) SamsungBrowser/28.0 Chrome/130.0.0.0 Mobile Safari/537.36'), false);
  assert.equal(ohnePaintOrder('Mozilla/5.0 (Linux; Android 10; K) Chrome/122.0.0.0 Mobile Safari/537.36'), true);
  assert.equal(ohnePaintOrder('Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) CriOS/130.0 Mobile/15E148 Safari/604.1'), false);
});
