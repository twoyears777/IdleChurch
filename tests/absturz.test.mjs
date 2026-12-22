// ab 1.17.0: Absturz-Melder – Regeln (js/logik/absturz.js) und Verdrahtung
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  verlaufMerken, verlaufText, lebtAuswerten, lastInfo, fehlerEintrag, fehlerSchluessel, pufferRein, rpcDaten, haengerMs,
  VERLAUF_MAX, PUFFER_MAX, ALT_MAX_MS,
} from '../js/logik/absturz.js';
import { netzOderMelden } from '../js/system/absturz.js';
import { rufen } from '../js/system/rangliste.js';

test('Verlauf fasst gleiche Aktionen zusammen und bleibt kurz', () => {
  const v = [];
  for (let i = 0; i < 20; i++) verlaufMerken(v, 'kaufen');
  verlaufMerken(v, 'albumOeffnen');
  assert.equal(verlaufText(v), 'kaufen×20 › albumOeffnen');
  for (let i = 0; i < 10; i++) verlaufMerken(v, 'a' + i);
  assert.equal(v.length, VERLAUF_MAX);
});

test('Lebenszeichen: nur „sichtbar“ zählt als Absturz', () => {
  const jetzt = 1e12;
  assert.equal(lebtAuswerten(null, jetzt), null);
  assert.equal(lebtAuswerten({ sichtbar: false, zuletzt: jetzt - 1000 }, jetzt), null);
  assert.equal(lebtAuswerten({ sichtbar: true, zuletzt: jetzt - ALT_MAX_MS - 1 }, jetzt), null);
  const a = lebtAuswerten({ sichtbar: true, version: '1.17.0', start: jetzt - 90000, zuletzt: jetzt - 60000, ansicht: 'album', verlauf: 'x' }, jetzt);
  assert.equal(a.art, 'absturz');
  assert.equal(a.ansicht, 'album');
  assert.equal(a.laufzeit_sek, 30);
});

test('Lebenszeichen ab 1.17.1: Last-Hinweis landet in der Meldung (alte „speicher“ bleibt lesbar)', () => {
  const jetzt = Date.now();
  assert.equal(lastInfo({ knoten: 1742, bilder: 104, bildPixel: 13107200 }), 'Knoten 1742 · Bilder 104 (50 MB)');
  assert.match(lastInfo({ knoten: 1, bilder: 0, jsMb: 7 }), /JS 7 MB$/);
  assert.equal(lebtAuswerten({ sichtbar: true, zuletzt: jetzt, info: 'Knoten 5' }, jetzt).meldung, 'Knoten 5');
  assert.equal(lebtAuswerten({ sichtbar: true, zuletzt: jetzt, speicher: 80 }, jetzt).meldung, 'Speicher 80 MB');
});

test('Lebenszeichen ab 1.20.0: ohne Fokus → Marke „ohne Fokus“ vorn (evtl. nur weggewischt)', () => {
  const jetzt = Date.now();
  const m = lebtAuswerten({ sichtbar: true, fokus: false, zuletzt: jetzt, info: 'Knoten 5' }, jetzt).meldung;
  assert.equal(m, 'ohne Fokus · Knoten 5');
  assert.equal(lebtAuswerten({ sichtbar: true, fokus: false, zuletzt: jetzt }, jetzt).meldung, 'ohne Fokus');
  assert.equal(lebtAuswerten({ sichtbar: true, fokus: true, zuletzt: jetzt, info: 'Knoten 5' }, jetzt).meldung, 'Knoten 5');
});

test('Fehler: fremde Skripte und „Script error.“ zählen nicht, Adresse wird gekürzt', () => {
  const herkunft = 'https://idlechurch.de';
  assert.equal(fehlerEintrag('Script error.', { herkunft }), null);
  assert.equal(fehlerEintrag(new Error('x'), { quelle: 'https://fremd.de/a.js', herkunft }), null);
  const f = new Error('kaputt');
  f.stack = `Error: kaputt\n    at a (${herkunft}/js/main.js:1:2)`;
  const e = fehlerEintrag(f, { quelle: herkunft + '/js/main.js', herkunft });
  assert.equal(e.meldung, 'kaputt');
  assert.equal(e.quelle, '/js/main.js');
  assert.ok(!e.stapel.includes(herkunft));
});

test('Puffer zählt gleiche Meldungen zusammen und ist begrenzt', () => {
  const p = [];
  const e = { art: 'fehler', meldung: 'm', stapel: 'a\nb', version: '1.17.0' };
  pufferRein(p, e); pufferRein(p, e);
  assert.equal(p.length, 1);
  assert.equal(p[0].anzahl, 2);
  for (let i = 0; i < 20; i++) pufferRein(p, { ...e, meldung: 'm' + i });
  assert.equal(p.length, PUFFER_MAX);
  assert.notEqual(fehlerSchluessel(p[0]), fehlerSchluessel(e));
});

test('RPC-Daten passen zur SQL-Funktion', () => {
  const d = rpcDaten({ art: 'haenger', version: '1.17.0' });
  const sql = readFileSync(new URL('../werkzeuge/sql/supabase-1.17.0-fehler.sql', import.meta.url), 'utf8');
  for (const k of Object.keys(d)) assert.ok(sql.includes(k), k);
  assert.equal(haengerMs(1000, 5000), 0);
  assert.equal(haengerMs(1000, 10000), 9000);
});

test('main.js richtet den Absturz-Melder ein und die Schleife meldet Fehler', () => {
  const main = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  assert.match(main, /absturzEinrichten\(\{ aktionen/);
  assert.match(main, /melden: \(fehler\) => absturz\.melden/);
});

// ab 1.17.0 (B5): Rätsel kommt aus dem Web Worker in den Zwischenspeicher
test('Rätsel: Ergebnis aus dem Worker wird gemerkt, falsches verworfen', async () => {
  const { raetselWerte, raetselBereit, raetselMerken, raetselErzeugen } = await import('../js/logik/raetsel.js');
  const z = { dauerhaft: { karten: {}, raetsel: { geloest: 0, saat: 4242, felder: '', stufe: 0 } } };
  const w = raetselWerte(z);
  assert.equal(raetselBereit(w), false);
  raetselMerken(w, { n: w.n + 1, bereiche: [] });
  assert.equal(raetselBereit(w), false);
  const echt = raetselErzeugen(w.n, w.saat, w.stufe);
  assert.equal(raetselBereit(w), true);
  raetselMerken(w, JSON.parse(JSON.stringify(echt)));
  assert.equal(raetselBereit(w), true);
});

test('netzOderMelden: Netzfehler aus rufen() bleiben still, Programmierfehler gehen an den Melder', async () => {
  const gemeldet = [];
  let danach = 0;
  const faenger = netzOderMelden('ort', () => { danach++; }, (f, wo) => gemeldet.push([f.name, wo]));
  const echt = globalThis.fetch;
  try {
    const faelle = [
      async () => { throw new TypeError('Failed to fetch'); },
      async () => ({ ok: false, status: 503 }),
      async () => ({ ok: true, text: async () => '<html>' }),
    ];
    for (const fall of faelle) {
      globalThis.fetch = fall;
      await rufen('x', {}).then(() => assert.fail('muss werfen'), faenger);
    }
  } finally { globalThis.fetch = echt; }
  assert.deepEqual(gemeldet, []);
  await Promise.resolve().then(() => null.x).catch(faenger);
  assert.deepEqual(gemeldet, [['TypeError', 'ort']]);
  assert.equal(danach, 4);
});
