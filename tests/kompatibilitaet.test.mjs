// Kompatibilität (ab 0.40.3): Das Spiel soll auch auf älteren Geräten laufen – voll ab iOS 15 / Chrome 88,
// Grundgerüst ab iOS 13.4 / Chrome 80, darunter der Hinweis „Gerät zu alt“. Diese Tests verhindern Rückfälle.
// Sprachmittel (Syntax) prüft zusätzlich ESLint: Spielcode nur bis ES2020 (eslint.config.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { CQW_CONTAINER, HAS_ERSATZ } from '../design/kompat.js';

const WURZEL = new URL('..', import.meta.url);
const lesen = (p) => readFileSync(new URL(p, WURZEL), 'utf8');
function dateien(ordner, endung) {
  const aus = [];
  for (const name of readdirSync(new URL(ordner, WURZEL))) {
    const p = `${ordner}/${name}`;
    if (statSync(new URL(p, WURZEL)).isDirectory()) aus.push(...dateien(p, endung));
    else if (p.endsWith(endung)) aus.push(p);
  }
  return aus;
}
const JS = [...dateien('js', '.js'), ...dateien('design', '.js'), 'sw.js'];
const CSS = dateien('design', '.css');
const ohneKommentare = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');

test('Spielcode nutzt keine zu neuen Funktionen (Mindestens iOS 15.0 / Chrome 88)', () => {
  const verboten = [
    [/\bObject\.hasOwn\(/, 'Object.hasOwn (iOS 15.4) → Object.prototype.hasOwnProperty.call'],
    [/\.at\(-?\d/, '.at() (iOS 15.4)'],
    [/\bstructuredClone\(/, 'structuredClone (iOS 15.4)'],
    [/\.replaceAll\(/, 'replaceAll (Chrome 85)'],
    [/\.(findLast|findLastIndex|toSorted|toReversed|toSpliced)\(/, 'Array-Funktionen aus ES2023'],
    [/\bObject\.groupBy\b|\bMap\.groupBy\b/, 'groupBy (iOS 17.4)'],
    [/\bPromise\.withResolvers\b/, 'Promise.withResolvers (iOS 17.4)'],
    [/\bcrypto\.randomUUID\(\)(?![^\n]*\?)/, 'crypto.randomUUID ohne Prüfung (iOS 15.4)'],
    [/\bnew BroadcastChannel\b/, 'BroadcastChannel ohne Prüfung (iOS 15.4)'],
  ];
  for (const d of JS) {
    const s = ohneKommentare(lesen(d));
    for (const [regel, name] of verboten) {
      if (name.includes('BroadcastChannel') && /typeof BroadcastChannel/.test(s)) continue;
      if (name.includes('randomUUID') && /crypto\?\.randomUUID/.test(s)) continue;
      assert.ok(!regel.test(s), `${d}: ${name}`);
    }
  }
});

test('Container-Einheiten nur mit Ersatz: calc(x * var(--cqw, 1cqw))', () => {
  for (const d of CSS) {
    const s = ohneKommentare(lesen(d)).replace(/var\(--cqw, 1cqw\)/g, '');
    assert.ok(!/\d(cqw|cqh|cqi|cqb|cqmin|cqmax)\b/.test(s), `${d}: Container-Einheit ohne var(--cqw, 1cqw)`);
    assert.ok(!/@container/.test(s), `${d}: @container-Regeln brauchen einen Ersatz (gibt es noch nicht)`);
  }
});

test('Jeder Container (container-type) steht in design/kompat.js → CQW_CONTAINER', () => {
  const liste = CQW_CONTAINER.split(',').map((x) => x.trim());
  for (const d of CSS) {
    const s = ohneKommentare(lesen(d));
    for (const m of s.matchAll(/([^{}]+)\{[^}]*container-type:/g)) {
      for (const sel of m[1].split(',').map((x) => x.trim())) assert.ok(liste.includes(sel), `${d}: Container „${sel}“ fehlt in CQW_CONTAINER`);
    }
  }
});

test('Jede :has()-Regel hat einen Ersatz (design/kompat.js + elemente-18-kompat.css)', () => {
  const elemente = HAS_ERSATZ.map(([el]) => el);
  const ersatz = lesen('design/elemente-18-kompat.css');
  for (const d of CSS) {
    const s = ohneKommentare(lesen(d));
    for (const m of s.matchAll(/(\.[\w-]+)(?::not\()?:has\(/g)) {
      assert.ok(elemente.includes(m[1]), `${d}: ${m[1]}:has(…) fehlt in HAS_ERSATZ`);
      assert.ok(ersatz.includes(`${m[1]}.has-ersatz`) || ersatz.includes(`${m[1]}:not(.has-ersatz)`), `${d}: ${m[1]} fehlt in elemente-18-kompat.css`);
    }
  }
});

test('index.html: Hinweis „Gerät zu alt“ lädt vor dem Spiel, Ersatz-CSS zuletzt', () => {
  const html = lesen('index.html');
  const t = html.indexOf('js/inhalte/texte/altgeraet.js');
  const a = html.indexOf('js/system/altgeraet.js');
  const start = html.indexOf('js/start.js');
  assert.ok(t > 0 && t < a && a < start, 'Reihenfolge: Texte → altgeraet.js → start.js');
  const css = [...html.matchAll(/href="(design\/[^"]+\.css)"/g)].map((m) => m[1]);
  assert.equal(css.at(-1), 'design/elemente-18-kompat.css');
});

test('Hinweis-Skripte sind einfaches JavaScript (ES5, laufen auf jedem Gerät)', () => {
  for (const d of ['js/system/altgeraet.js', 'js/inhalte/texte/altgeraet.js']) {
    const s = ohneKommentare(lesen(d));
    assert.ok(!/=>|`|\b(let|const|class|import|export|async|await)\b|\?\.|\?\?/.test(s), `${d}: nur ES5`);
  }
});
