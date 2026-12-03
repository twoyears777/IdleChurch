// Prüft, dass Logik, Inhalte, Design und Ansicht getrennt bleiben. Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { elementeCss } from './hilfen.mjs';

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

// Alle Import-Pfade einer Datei (import ... from '...', import '...', import('...')), als Pfade ab Repo-Wurzel.
function importZiele(d) {
  const s = ohneKommentare(lies(d));
  const ziele = [];
  for (const m of s.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)(['"])([^'"]+)\1/g)) {
    const pfad = m[2];
    ziele.push({ pfad, ziel: pfad.startsWith('.') ? normalize(join(dirname(d), pfad)) : pfad });
  }
  return ziele;
}

test('Logik importiert nur aus js/logik/ und js/inhalte/ (nicht aus system, ansicht, design, main)', () => {
  for (const d of dateien('js/logik', '.js')) {
    for (const { pfad, ziel } of importZiele(d)) {
      assert.ok(pfad.startsWith('.'), `${d} importiert ein Paket: ${pfad}`);
      assert.ok(/^js\/(logik|inhalte)\//.test(ziel), `${d} importiert ${pfad} (erlaubt: js/logik/, js/inhalte/)`);
    }
  }
});

// Spielstand-Speicher wird nur über Parameter mit Vorgabe globalThis.localStorage angesprochen (testbar ohne Browser).
test('Logik greift nicht auf die Seite zu (kein DOM, kein window, localStorage nur über globalThis als Parameter-Vorgabe)', () => {
  const verboten = [
    [/\bdocument\b/, 'document'],
    [/\bwindow\b/, 'window'],
    [/\bnavigator\b/, 'navigator'],
    [/\blocation\./, 'location'],
    [/\b(innerHTML|outerHTML|textContent|classList)\b/, 'DOM-Eigenschaft'],
    [/\b(querySelector|querySelectorAll|getElementById|createElement|addEventListener)\b/, 'DOM-Methode'],
    [/\brequestAnimationFrame\b/, 'requestAnimationFrame'],
    [/(?<!globalThis\.)\b(localStorage|sessionStorage)\b/, 'localStorage/sessionStorage ohne globalThis.'],
  ];
  for (const d of dateien('js/logik', '.js')) {
    const s = ohneKommentare(lies(d));
    for (const [regel, name] of verboten) assert.ok(!regel.test(s), `${d} greift auf die Seite zu: ${name}`);
  }
});

test('Inhalte importieren nur andere Dateien aus js/inhalte/ (keine Logik, kein System, kein Design, keine Ansicht)', () => {
  for (const d of dateien('js/inhalte', '.js')) {
    for (const { pfad, ziel } of importZiele(d)) {
      assert.ok(pfad.startsWith('.'), `${d} importiert ein Paket: ${pfad}`);
      assert.ok(/^js\/inhalte\//.test(ziel), `${d} importiert ${pfad} (erlaubt: nur js/inhalte/)`);
    }
  }
});

test('Inhalte sind reine Daten (keine Farben)', () => {
  for (const d of dateien('js/inhalte', '.js')) {
    const s = ohneKommentare(lies(d));
    assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(s), `${d} enthält einen Farbcode`);
  }
});

// Zahlen-Konstanten in der Ansicht (z. B. WECHSEL_MS = 800) sind Spiel-/Design-Werte und gehören nach
// js/inhalte/ oder design/aussehen.js. Neue Fundstellen lassen den Test rot werden; bekannte Ausnahmen stehen hier.
const ANSICHT_ZAHLEN_AUSNAHMEN = [
  'js/ansicht/karten/shop.js:WECHSEL_MS',
  'js/ansicht/karten/belohnung.js:FUNKEN',
];

test('Ansicht: keine Zahlen-Konstanten in GROSSBUCHSTABEN (außer bekannten Ausnahmen)', () => {
  const gefunden = [];
  for (const d of [...dateien('js/ansicht', '.js'), 'js/main.js', 'js/event.js', 'js/start.js']) {
    const s = ohneKommentare(lies(d));
    for (const m of s.matchAll(/^\s*(?:export\s+)?(?:const|let)\s+([A-Z][A-Z0-9_]*)\s*=\s*([-+*/().\d\s_e]+);/gm)) {
      if (/\d/.test(m[2])) gefunden.push(`${d}:${m[1]}`);
    }
  }
  const neu = gefunden.filter((f) => !ANSICHT_ZAHLEN_AUSNAHMEN.includes(f));
  assert.deepEqual(neu, [], `Neue Zahlen-Konstanten in der Ansicht (nach js/inhalte/ oder design/aussehen.js): ${neu.join(', ')}`);
  const veraltet = ANSICHT_ZAHLEN_AUSNAHMEN.filter((a) => !gefunden.includes(a));
  assert.deepEqual(veraltet, [], `Ausnahmen, die es nicht mehr gibt (Liste aufräumen): ${veraltet.join(', ')}`);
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

test('Farben in design/elemente-*.css nur über Variablen aus thema.css', () => {
  const s = ohneKommentare(elementeCss());
  assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(s), 'design/elemente-*.css enthält feste Farbcodes');
});

test('design/elemente-*.css: alle Dateien in index.html verlinkt, in Namensreihenfolge (Kaskade)', () => {
  const html = lies('index.html');
  const verlinkt = [...html.matchAll(/href="(design\/elemente-[^"]+\.css)"/g)].map((m) => m[1]);
  const vorhanden = dateien('design', '.css').map((d) => d.replaceAll('\\', '/')).filter((d) => /^design\/elemente-/.test(d)).sort();
  assert.deepEqual(verlinkt, vorhanden);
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
