// Tests 0.33.0: Event-Landschaft (Wunsch Lukas: Winter-Deko über die ganze Event-Karte statt „unten auf einem Haufen“,
// mehrere animierte Schneemänner, Start auf dem ersten Ministry). Lage auf dem Bildschirm prüft der Playwright-Prüfer
// (Rechtecke bei 360/390/440 px), hier nur Form und Verweise der Einträge.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { EVENTS } from '../js/inhalte/events/index.js';
import { EVENT_WELT, eventDekoPfade } from '../design/eventwelt.js';
import { DEKO_GANZ } from '../design/deko.js';

const PUNKT_ARTEN = ['rauch', 'taube', 'giessen', 'drachen', 'feuer', 'flackern'];

test('Event-Landschaft: jede Event-Welt hat Deko über alle Ministry-Plätze, gültige Einträge', () => {
  for (const ev of EVENTS) {
    const W = EVENT_WELT[ev.bilder];
    assert.ok(W && Array.isArray(W.deko) && W.deko.length >= ev.ministries.length, ev.id);
    const bloecke = new Set();
    for (const k of W.deko) {
      assert.match(k.bild, /^[a-z0-9-]+\.webp$/, k.bild);
      assert.ok(Number.isInteger(k.block) && k.block >= 0 && k.block < ev.ministries.length, `${k.bild} block ${k.block}`);
      assert.ok(['links', 'rechts'].includes(k.seite), k.bild);
      for (const z of ['dy', 'rand', 'breite']) assert.ok(Number.isFinite(k[z]), `${k.bild} ${z}`);
      assert.ok(k.breite > 0 && k.rand >= 0, k.bild);
      if (k.anim) {
        assert.ok(DEKO_GANZ.includes(k.anim.art) || PUNKT_ARTEN.includes(k.anim.art), k.anim.art);
        if (!DEKO_GANZ.includes(k.anim.art)) assert.ok(Number.isFinite(k.anim.x) && Number.isFinite(k.anim.y), k.bild);
      }
      bloecke.add(k.block);
    }
    assert.equal(bloecke.size, ev.ministries.length, 'neben jedem Ministry steht Deko');
    assert.ok(Number.isFinite(W.startMitte));
  }
});

test('Event-Landschaft: mehrere Schneemänner, mehrere davon bewegt; neue Winter-Bilder mehrfach', () => {
  const D = EVENT_WELT.weihnachten.deko;
  const schneemaenner = D.filter((k) => k.bild.startsWith('schneemann'));
  assert.ok(schneemaenner.length >= 4);
  assert.ok(schneemaenner.filter((k) => k.anim?.art === 'wackeln').length >= 3);
  for (const b of ['schneemann-2', 'schneemann-3', 'schlitten', 'iglu', 'schneetanne', 'schneehuegel']) {
    assert.ok(D.filter((k) => k.bild === b + '.webp').length >= 2, b);
  }
  // Vorladen: jedes Bild genau einmal
  const pfade = eventDekoPfade('weihnachten');
  assert.equal(new Set(pfade).size, pfade.length);
  assert.ok(pfade.includes('assets/deko/iglu.webp'));
});

test('Event-Landschaft: Bewegungen mit Versatz und ohne Bewegung bei prefers-reduced-motion', () => {
  const css = readFileSync(new URL('../design/elemente.css', import.meta.url), 'utf8');
  const block = css.slice(css.indexOf('0.33.0 Event-Landschaft'));
  for (const art of [...DEKO_GANZ, 'flackern']) assert.match(block, new RegExp(`@keyframes deko-${art}`), art);
  assert.match(block, /prefers-reduced-motion: reduce[\s\S]*\.deko-ganz > img\.asset \{ animation: none; \}/);
  const verz = EVENT_WELT.weihnachten.deko.filter((k) => k.anim?.art === 'wackeln').map((k) => k.anim.verz);
  assert.equal(new Set(verz).size, verz.length, 'Schneemänner wackeln nicht gleichzeitig');
});
