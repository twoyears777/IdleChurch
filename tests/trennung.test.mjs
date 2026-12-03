// Prüft, dass Logik, Inhalte, Design und Ansicht getrennt bleiben. Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { saeen } from './hilfen.mjs';
saeen(); // fester Seed: Tests hängen nicht vom echten Zufall ab

const WURZEL = new URL('..', import.meta.url).pathname;

function dateien(ordner, endung) {
  const pfad = join(WURZEL, ordner);
  const ergebnis = [];
  for (const name of readdirSync(pfad)) {
    const voll = join(pfad, name);
    if (statSync(voll).isDirectory()) ergebnis.push(...dateien(join(ordner, name), endung));
    else if (name.endsWith(endung)) ergebnis.push(join(ordner, name));
  }
  return ergebnis;
}
const lies = (d) => readFileSync(join(WURZEL, d), 'utf8');
const ohneKommentare = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');

test('Logik kennt weder Seite noch Design noch Ansicht', () => {
  for (const d of dateien('js/logik', '.js')) {
    const s = ohneKommentare(lies(d));
    assert.ok(!/\bdocument\b|\bwindow\.|innerHTML/.test(s), `${d} greift auf die Seite zu`);
    assert.ok(!/from '.*(design|ansicht)\//.test(s), `${d} importiert Design oder Ansicht`);
  }
});

test('Inhalte sind reine Daten (keine Logik, kein Design, keine Farben)', () => {
  for (const d of dateien('js/inhalte', '.js')) {
    const s = ohneKommentare(lies(d));
    assert.ok(!/from '.*(logik|design|ansicht)\//.test(s), `${d} importiert Logik/Design/Ansicht`);
    assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(s), `${d} enthält einen Farbcode`);
  }
});

test('Farbcodes nur im Design-Ordner', () => {
  for (const d of [...dateien('js', '.js'), 'index.html']) {
    const s = ohneKommentare(lies(d)).replace(/<meta name="theme-color"[^>]*>/, '');
    assert.ok(!/#[0-9a-fA-F]{6}\b|rgba?\(/.test(s), `${d} enthält eine Farbe`);
  }
});

test('Keine Texte im CSS', () => {
  for (const d of dateien('design', '.css')) {
    const s = ohneKommentare(lies(d));
    for (const m of s.matchAll(/content:\s*(['"])(.*?)\1/g)) {
      assert.equal(m[2], '', `${d}: Text "${m[2]}" im CSS`);
    }
  }
});

test('Farben im elemente.css nur über Variablen aus thema.css', () => {
  const s = ohneKommentare(lies('design/elemente.css'));
  assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(s), 'elemente.css enthält feste Farbcodes');
});

test('Ansicht enthält keine festen deutschen Texte', () => {
  const verdaechtig = /'(BAUEN|MAX|Stufe|Einsammeln|Willkommen|Verbessern|Mitarbeiter|Spenden|Segen)[^']*'/;
  for (const d of [...dateien('js/ansicht', '.js'), 'js/main.js', 'js/event.js', 'js/start.js']) {
    const s = ohneKommentare(lies(d));
    assert.ok(!verdaechtig.test(s), `${d} enthält einen festen Text`);
  }
  assert.ok(!/>[A-Za-zÄÖÜäöü]{3,}</.test(lies('index.html').replace(/<title>.*<\/title>/, '')), 'index.html enthält Text');
});

test('Bildpfade nur in design/assets.js (ab 0.7.0)', () => {
  for (const d of [...dateien('js', '.js'), ...dateien('design', '.js')]) {
    if (d.endsWith('assets.js')) continue;
    const s = ohneKommentare(lies(d));
    assert.ok(!/['"`]assets\//.test(s), `${d} enthält einen Bildpfad`);
  }
});

test('Spielwerte der Ministries nur in js/inhalte/ (keine Zahlen für Dauer/Kosten in Logik und Ansicht)', () => {
  for (const d of [...dateien('js/logik', '.js'), ...dateien('js/ansicht', '.js')]) {
    const s = ohneKommentare(lies(d));
    assert.ok(!/(durchlaufSek|basisKosten|freischaltKosten|basisErtrag|geschwindigkeit)\s*:\s*\d/.test(s), `${d} setzt einen Spielwert`);
  }
});

test('System-Dateien (Updates, Service Worker) ohne sichtbare Texte und ohne Farben', () => {
  for (const d of ['js/system/update.js', 'js/system/bildschirm.js', 'sw.js']) {
    const s = ohneKommentare(lies(d));
    assert.ok(!/innerHTML|textContent/.test(s), `${d} schreibt Text auf die Seite`);
    assert.ok(!/#[0-9a-fA-F]{6}\b/.test(s), `${d} enthält eine Farbe`);
  }
});

// ---------- ab 0.7.0 (zusätzlich) ----------
test('Design rechnet nicht: keine Spiellogik im Design-Ordner', () => {
  for (const d of dateien('design', '.js')) {
    const s = ohneKommentare(lies(d));
    assert.ok(!/from '.*(logik|ansicht)\//.test(s), `${d} importiert Logik oder Ansicht`);
    assert.ok(!/localStorage|\bzustand\b/.test(s), `${d} greift auf den Spielstand zu`);
  }
});

test('Ansicht und Start: keine festen Symbole (gehören nach design/aussehen.js → SYMBOLE)', () => {
  // erlaubt: Buchstaben mit Umlauten und Satzzeichen wie „“ – … ·
  // eslint-disable-next-line no-control-regex
  const symbol = /[^\u0000-\x7FäöüÄÖÜß„“–…·×]/u;
  for (const d of [...dateien('js/ansicht', '.js'), 'js/main.js', 'js/event.js', 'js/start.js']) {
    ohneKommentare(lies(d)).split('\n').forEach((zeile, i) => {
      assert.ok(!symbol.test(zeile), `${d}:${i + 1} enthält ein festes Symbol: ${zeile.trim()}`);
    });
  }
});

test('Ansicht und Start: keine festen Zeiten (gehören nach design/aussehen.js → ANIMATION)', () => {
  for (const d of [...dateien('js/ansicht', '.js'), 'js/main.js', 'js/event.js', 'js/start.js']) {
    const s = ohneKommentare(lies(d));
    assert.ok(!/setTimeout\([^;]*,\s*\d{2,}\s*\)/.test(s), `${d} enthält eine feste Wartezeit`);
  }
});

test('Ansicht: keine festen Pixel-Werte im HTML (gehören ins CSS oder nach KARTE_MASSE)', () => {
  for (const d of dateien('js/ansicht', '.js')) {
    const s = ohneKommentare(lies(d));
    assert.ok(!/\d+px/.test(s), `${d} enthält einen festen Pixel-Wert`);
  }
});
