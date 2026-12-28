// Tests zu update (zusammengelegt aus tests/neu026-update-meldung, neu0352-update). Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TEXTE } from '../js/inhalte/texte.js';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { saeen } from './hilfen.mjs';
saeen(); // fester Seed: Tests hängen nicht vom echten Zufall ab

// ===== aus neu0352-update.test.mjs =====
{
  // Tests 0.35.2 (Aufräum-Analyse, Bugs B1/B2/B4, S7): Service Worker und Update-Mechanik mit nachgebautem Browser.
  // sw.js läuft in einer eigenen vm-Umgebung, js/system/update.js wird mit nachgebauten Browser-Objekten importiert.

  const BASIS = 'https://beispiel.test/IdleChurch/';

  // ---------- nachgebauter Cache-Speicher (CacheStorage) ----------
  function cacheSpeicher() {
    const speicher = new Map(); // name → Map(url → Response)
    const schluessel = (k) => new URL(typeof k === 'string' ? k : k.url, BASIS).href;
    const cache = (m) => ({
      async match(k) { const r = m.get(schluessel(k)); return r ? r.clone() : undefined; },
      async put(k, r) { m.set(schluessel(k), r.clone()); },
      async delete(k) { return m.delete(schluessel(k)); },
      async keys() { return [...m.keys()].map((url) => ({ url })); }, // ab 1.12.2
    });
    return {
      speicher,
      async open(n) { if (!speicher.has(n)) speicher.set(n, new Map()); return cache(speicher.get(n)); },
      async keys() { return [...speicher.keys()]; },
      async delete(n) { return speicher.delete(n); },
    };
  }

  // ---------- sw.js in einer vm ----------
  // server: { 'pfad': status oder Text } – fehlende Pfade = 404; zaehler zählt die Netzabrufe je Pfad
  function swStarten(server, caches = cacheSpeicher()) {
    const zaehler = {};
    const handler = {};
    const fetch = async (ziel) => {
      const url = typeof ziel === 'string' ? ziel : ziel.url; // ab 1.12.2: auch Anfragen der Seite (fetch-Handler)
      const pfad = new URL(url).pathname.replace('/IdleChurch/', '').replace(/^$/, './') || './';
      zaehler[pfad] = (zaehler[pfad] || 0) + 1;
      let inhalt = server[pfad];
      if (typeof inhalt === 'function') inhalt = inhalt(url); // ab 0.36.0: Antwort je Abruf (z. B. veraltetes CDN)
      if (inhalt === undefined) return new Response('', { status: 404 });
      if (typeof inhalt === 'number') return new Response('', { status: inhalt });
      const antwort = new Response(inhalt, { status: 200 });
      Object.defineProperty(antwort, 'type', { value: 'basic' }); // ab 1.12.2: wie eine echte Antwort der eigenen Seite
      return antwort;
    };
    const self = {
      registration: { scope: BASIS },
      location: { origin: 'https://beispiel.test' },
      addEventListener: (art, fn) => { handler[art] = fn; },
      skipWaiting() {},
      clients: { claim: async () => {} },
    };
    const wartezeiten = []; // setTimeout im SW: Wartezeit merken, im Test sofort ausführen
    const kontext = vm.createContext({ self, caches, fetch, Response, URL, Date, Promise, Error, crypto: globalThis.crypto, AbortController,
      // ab 1.17.0: Zeitlimit der Downloads (NETZ_LIMIT_MS) läuft im Test nie ab
      setTimeout: (fn, ms) => { if (ms === 30000) return 0; wartezeiten.push(ms); return setTimeout(fn, 0); }, clearTimeout: () => {} });
    vm.runInContext(readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), kontext);
    const aktualisieren = () => new Promise((fertig) => {
      handler.message({ data: { art: 'aktualisieren' }, ports: [{ postMessage: (m) => fertig(JSON.parse(JSON.stringify(m))) }], waitUntil() {} });
    });
    const navigieren = async () => {
      let warten = null;
      let antwort = null;
      handler.fetch({
        request: { method: 'GET', url: BASIS, mode: 'navigate' },
        respondWith: (p) => { antwort = p; },
        waitUntil: (p) => { warten = p; },
      });
      await antwort;
      return warten;
    };
    const version = async () => { const e = await (await caches.open('idlechurch-meta')).match('aktuell'); return e ? e.text() : null; };
    const bereit = async () => { const e = await (await caches.open('idlechurch-meta')).match('bereit'); return e ? e.text() : null; };
    // ab 1.12.2: Datei so holen, wie die Seite sie bekommt (über den fetch-Handler des Service Workers) → Response
    const holen = async (pfad) => {
      let antwort = null;
      handler.fetch({ request: { method: 'GET', url: BASIS + pfad, mode: 'no-cors' }, respondWith: (p) => { antwort = p; }, waitUntil() {} });
      return antwort;
    };
    const text = async (pfad) => (await holen(pfad)).text();
    // ab 1.12.2: Liste einer Version (Datei → Ort), Schlüssel ohne den Ordner der Seite
    const liste = async (v) => {
      const e = await (await caches.open('idlechurch-meta')).match('liste-' + encodeURIComponent(v));
      if (!e) return null;
      return Object.fromEntries(Object.entries(JSON.parse(await e.text()).e).map(([k, o]) => [k.replace('/IdleChurch/', '') || './', o]));
    };
    const inhalt = () => [...(caches.speicher.get('idlechurch-inhalt') || new Map()).keys()].map((u) => u.replace(BASIS, '')).sort();
    return { caches, zaehler, aktualisieren, navigieren, version, bereit, wartezeiten, holen, text, liste, inhalt };
  }

  const dateien = (liste) => JSON.stringify({ dateien: liste });

  test('0.35.2 B2: fehlendes Bild bricht das Update nicht ab, wird als „fehlt“ gemerkt', async () => {
    const sw = swStarten({
      'version.json': '{"version":"2"}', 'dateien.json': dateien(['js/a.js', 'assets/fehlt.webp']), './': '<html>', 'js/a.js': 'x',
    });
    assert.deepEqual(await sw.aktualisieren(), { neu: true });
    assert.equal(await sw.version(), '2');
    assert.equal((await sw.liste('2'))['assets/fehlt.webp'], null, 'als „fehlt“ gemerkt');
    assert.equal((await sw.holen('assets/fehlt.webp')).status, 404);
    assert.equal(sw.zaehler['assets/fehlt.webp'], 1, 'nicht erneut im Netz gefragt');
  });

  test('1.29.0: kurzer 404 bei einem Bild, das es laut Prüfsumme gibt → nicht als „fehlt“ gemerkt, beim Benutzen frisch geholt', async () => {
    const dateienJson = JSON.stringify({ dateien: ['js/a.js', 'assets/da.webp', 'assets/nie.webp'], pruef: { 'assets/da.webp': createHash('sha256').update('bild').digest('hex').slice(0, 16) } });
    const server = { 'version.json': '{"version":"2"}', 'dateien.json': dateienJson, './': '<html>', 'js/a.js': 'x' }, sw = swStarten(server);
    assert.deepEqual(await sw.aktualisieren(), { neu: true }); assert.equal((await sw.liste('2'))['assets/da.webp'], false); assert.equal((await sw.liste('2'))['assets/nie.webp'], null);
    assert.equal((await sw.holen('assets/da.webp')).status, 404, 'noch immer weg'); assert.equal((await sw.liste('2'))['assets/da.webp'], false, 'bleibt offen');
    server['assets/da.webp'] = 'bild'; assert.equal(await sw.text('assets/da.webp'), 'bild'); assert.equal((await sw.holen('assets/nie.webp')).status, 404); assert.equal(sw.zaehler['assets/nie.webp'], 1);
  });

  test('0.35.2 B2: fehlender Code → alte Version bleibt; beim nächsten Versuch nur noch die fehlende Datei laden', async () => {
    const server = {
      'version.json': '{"version":"2"}', 'dateien.json': dateien(['js/a.js', 'js/b.js', 'assets/x.webp']), './': '<html>', 'js/a.js': 'a', 'assets/x.webp': 'x',
    };
    const caches = cacheSpeicher();
    await (await caches.open('idlechurch-meta')).put('aktuell', new Response('1'));
    await caches.open('idlechurch-1');
    const sw = swStarten(server, caches);
    assert.deepEqual(await sw.aktualisieren(), { neu: false, fehler: true });
    assert.equal(await sw.version(), '1', 'alte Version gilt weiter');
    assert.ok(caches.speicher.has('idlechurch-1'), 'alter Speicher bleibt');
    assert.equal(await sw.liste('2'), null, 'keine Liste, solange etwas fehlt');
    server['js/b.js'] = 'b'; // Datei ist jetzt da
    assert.deepEqual(await sw.aktualisieren(), { neu: true });
    assert.equal(await sw.version(), '1', 'ab 0.89.0: nur vorbereitet');
    assert.equal(await sw.bereit(), '2');
    await sw.navigieren(); // App geöffnet → umschalten
    assert.equal(await sw.version(), '2');
    assert.equal(await sw.bereit(), null);
    assert.equal(sw.zaehler['js/a.js'], 2, 'Code wird beim Wiederholen neu geladen (keine veraltete Datei)');
    assert.equal(sw.zaehler['assets/x.webp'], 1, 'schon geladenes Bild nicht noch einmal geladen');
    assert.equal(sw.zaehler['js/b.js'], 2);
    assert.ok(!caches.speicher.has('idlechurch-1'), 'alter Speicher danach gelöscht');
  });

  test('0.35.2 B2: fehlende index.html (Code) zählt nicht als Platzhalter', async () => {
    const sw = swStarten({ 'version.json': '{"version":"2"}', 'dateien.json': dateien([]) });
    assert.equal((await sw.aktualisieren()).neu, false);
    assert.equal(await sw.version(), null);
  });

  test('0.35.2 S7: fremde Speicher derselben Adresse bleiben beim Umschalten erhalten', async () => {
    const caches = cacheSpeicher();
    await caches.open('anderes-spiel-v3');
    await caches.open('idlechurch-v1'); // uralter eigener Speicher (bis 0.6.0)
    const sw = swStarten({ 'version.json': '{"version":"2"}', 'dateien.json': dateien([]), './': '<html>' }, caches);
    assert.deepEqual(await sw.aktualisieren(), { neu: true });
    assert.ok(caches.speicher.has('anderes-spiel-v3'));
    assert.ok(caches.speicher.has('idlechurch-meta'));
    assert.ok(!caches.speicher.has('idlechurch-v1'));
  });

  test('0.35.2 B1: beim Öffnen der App (navigate) sucht der Service Worker selbst nach einem Update', async () => {
    const sw = swStarten({ 'version.json': '{"version":"5"}', 'dateien.json': dateien([]), './': '<html>' });
    const warten = await sw.navigieren();
    assert.ok(warten, 'waitUntil mit der Update-Suche');
    await warten;
    assert.deepEqual(sw.wartezeiten, [10000], 'Update-Suche erst nach 10 s');
    assert.equal(await sw.version(), '5');
  });

  // ---------- 0.36.0: Prüfsummen (unveränderte Dateien aus dem alten Speicher übernehmen) ----------
  const mitPruef = (liste, pruef) => JSON.stringify({ dateien: liste, pruef });
  const H = (text) => createHash('sha256').update(text).digest('hex').slice(0, 16); // wie werkzeuge/dateiliste.mjs

  test('0.36.0 Prüfsummen: gleiche Prüfsumme → kein Netzabruf, geänderte → Netzabruf, Inhalt stimmt', async () => {
    const server = {
      'version.json': '{"version":"1"}', './': '<html>', 'js/a.js': 'a1', 'js/b.js': 'b1', 'assets/x.webp': 'x1',
      'dateien.json': mitPruef(['js/a.js', 'js/b.js', 'assets/x.webp'], { 'js/a.js': H('a1'), 'js/b.js': H('b1'), 'assets/x.webp': H('x1') }),
    };
    const caches = cacheSpeicher();
    const sw = swStarten(server, caches);
    assert.deepEqual(await sw.aktualisieren(), { neu: true });
    assert.equal(sw.zaehler['js/a.js'], 1);
    Object.assign(server, {
      'version.json': '{"version":"2"}', 'js/b.js': 'b2',
      'dateien.json': mitPruef(['js/a.js', 'js/b.js', 'assets/x.webp'], { 'js/a.js': H('a1'), 'js/b.js': H('b2'), 'assets/x.webp': H('x1') }),
    });
    assert.deepEqual(await sw.aktualisieren(), { neu: true });
    assert.equal(sw.zaehler['js/a.js'], 1, 'unverändert → nicht neu geladen');
    assert.equal(sw.zaehler['assets/x.webp'], 1, 'unverändertes Bild → nicht neu geladen');
    assert.equal(sw.zaehler['js/b.js'], 2, 'geändert → neu geladen');
    assert.equal(sw.zaehler['./'], 2, './ hat keine Prüfsumme → immer geladen');
    assert.equal(await sw.text('js/b.js'), 'b1', 'ab 0.89.0: laufende Version bleibt bis zum Öffnen');
    assert.ok(sw.inhalt().includes('js/b.js?p=' + H('b1')) && sw.inhalt().includes('js/b.js?p=' + H('b2')), 'beide Fassungen liegen bereit');
    await sw.navigieren();
    assert.equal(await sw.text('js/a.js'), 'a1');
    assert.equal(await sw.text('js/b.js'), 'b2');
    assert.ok(!sw.inhalt().includes('js/b.js?p=' + H('b1')), 'alte Fassung danach gelöscht');
    assert.equal(await sw.liste('1'), null, 'alte Liste danach gelöscht');
    // ab 1.12.2: kein Speicher pro Version mehr, unveränderte Dateien liegen genau einmal im Inhalts-Speicher
    assert.deepEqual([...caches.speicher.keys()].sort(), ['idlechurch-inhalt', 'idlechurch-meta']);
    assert.deepEqual(sw.inhalt(), ['?v=2', 'assets/x.webp?p=' + H('x1'), 'js/a.js?p=' + H('a1'), 'js/b.js?p=' + H('b2')]);
  });

  test('0.36.0 Prüfsummen: alter Speicher/alte Prüfsummen fehlen → alles normal laden', async () => {
    const server = {
      'version.json': '{"version":"2"}', './': '<html>', 'js/a.js': 'a',
      'dateien.json': mitPruef(['js/a.js'], { 'js/a.js': H('a') }),
    };
    // Version 1 gilt, aber ohne gemerkte Prüfsummen (z. B. von einem Service Worker vor 0.36.0)
    const caches = cacheSpeicher();
    await (await caches.open('idlechurch-meta')).put('aktuell', new Response('1'));
    await (await caches.open('idlechurch-1')).put(BASIS + 'js/a.js', new Response('alt'));
    const sw = swStarten(server, caches);
    assert.deepEqual(await sw.aktualisieren(), { neu: true });
    assert.equal(sw.zaehler['js/a.js'], 1);
    await sw.navigieren();
    assert.equal(await sw.text('js/a.js'), 'a');
    // Prüfsummen von Version 1 vorhanden, aber der Speicher selbst ist leer → ebenfalls laden
    const caches2 = cacheSpeicher();
    const meta = await caches2.open('idlechurch-meta');
    await meta.put('aktuell', new Response('1'));
    await meta.put('pruef', new Response(JSON.stringify({ version: '1', pruef: { 'js/a.js': H('a') } })));
    const sw2 = swStarten(server, caches2);
    assert.deepEqual(await sw2.aktualisieren(), { neu: true });
    assert.equal(sw2.zaehler['js/a.js'], 1);
  });

  test('0.36.0 Prüfsummen: Prüfsummen einer anderen Version werden ignoriert, „fehlt“-Marker nicht übernommen', async () => {
    const server = {
      'version.json': '{"version":"3"}', './': '<html>', 'js/a.js': 'a', 'assets/x.webp': 'x',
      'dateien.json': mitPruef(['js/a.js', 'assets/x.webp'], { 'js/a.js': H('a'), 'assets/x.webp': H('x') }),
    };
    const caches = cacheSpeicher();
    const meta = await caches.open('idlechurch-meta');
    await meta.put('aktuell', new Response('2'));
    await meta.put('pruef', new Response(JSON.stringify({ version: '1', pruef: { 'js/a.js': H('a') } }))); // passt nicht zu „2“
    await (await caches.open('idlechurch-2')).put(BASIS + 'js/a.js', new Response('alt'));
    const sw = swStarten(server, caches);
    await sw.aktualisieren();
    assert.equal(sw.zaehler['js/a.js'], 1, 'Prüfsummen einer anderen Version → laden');
    // Version 4: x.webp hat gleiche Prüfsumme, ist im alten Speicher aber als „fehlt“ gemerkt
    await (await caches.open('idlechurch-3')).put(BASIS + 'assets/x.webp', new Response('', { headers: { 'x-idlechurch-fehlt': '1' } }));
    await (await caches.open('idlechurch-meta')).put('pruef', new Response(JSON.stringify({ version: '3', pruef: { 'assets/x.webp': H('x') } })));
    server['version.json'] = '{"version":"4"}';
    await sw.aktualisieren();
    assert.equal(sw.zaehler['assets/x.webp'], 1, 'gleiche Prüfsumme liegt schon im Inhalts-Speicher → nicht neu geladen');
    await sw.navigieren();
    assert.equal(await sw.text('assets/x.webp'), 'x');
  });

  test('0.36.0 Prüfsummen (Review): veraltete Datei vom CDN wird nicht als „gut“ gemerkt, einmal am Zwischenspeicher vorbei', async () => {
    const abrufe = [];
    let cdnAlt = true; // erste Antwort ohne ?v= ist veraltet
    const server = {
      'version.json': '{"version":"2"}', './': '<html>',
      'js/a.js': (url) => { abrufe.push(url); return url.includes('?v=') && !cdnAlt ? 'neu' : 'alt'; },
      'dateien.json': mitPruef(['js/a.js'], { 'js/a.js': H('neu') }),
    };
    const caches = cacheSpeicher();
    cdnAlt = false;
    const sw = swStarten(server, caches);
    assert.deepEqual(await sw.aktualisieren(), { neu: true });
    assert.equal(abrufe.length, 2, 'falsche Prüfsumme → einmal mit ?v= nachladen');
    assert.equal(await sw.text('js/a.js'), 'neu');
    assert.equal((await sw.liste('2'))['js/a.js'], 'p=' + H('neu'), 'nach erfolgreichem Nachladen unter der Prüfsumme abgelegt');
    // CDN liefert auch mit ?v= noch alt → ab 0.54.0 dreimal abgelehnt (alte Version bleibt, kein Gemisch) …
    cdnAlt = true;
    server['version.json'] = '{"version":"3"}';
    server['dateien.json'] = mitPruef(['js/a.js'], { 'js/a.js': H('neuer') });
    for (let i = 0; i < 3; i++) {
      assert.equal((await sw.aktualisieren()).neu, false, `Versuch ${i + 1}: abgelehnt`);
      assert.equal(await (await (await caches.open('idlechurch-meta')).match('aktuell')).text(), '2', 'alte Version gilt weiter');
    }
    // … danach genommen, aber nicht gemerkt (ein Update darf nie für immer hängen)
    assert.deepEqual(await sw.aktualisieren(), { neu: true });
    assert.equal((await sw.liste('3'))['js/a.js'], 'v=3', 'passt nicht → nur für diese Version, beim nächsten Update wieder laden');
  });

  test('0.36.0 Prüfsummen: dateien.json ohne „pruef“ (altes Format) funktioniert wie vorher', async () => {
    const sw = swStarten({ 'version.json': '{"version":"2"}', 'dateien.json': dateien(['js/a.js']), './': '<html>', 'js/a.js': 'a' });
    assert.deepEqual(await sw.aktualisieren(), { neu: true });
    assert.equal(sw.zaehler['js/a.js'], 1);
  });

  // ---------- 1.13.0 (Stabilitäts-Check) ----------
  test('1.13.0: Startseite „./“ wird gegen die Prüfsumme von index.html geprüft (kein Gemisch alte Seite + neuer Code)', async () => {
    const server = {
      'version.json': '{"version":"2"}', './': 'alt', 'index.html': 'neu', 'js/a.js': 'a',
      'dateien.json': mitPruef(['index.html', 'js/a.js'], { 'index.html': H('neu'), 'js/a.js': H('a') }),
    };
    const sw = swStarten(server);
    assert.equal((await sw.aktualisieren()).neu, false, 'veraltete Startseite vom CDN → Version noch nicht nehmen');
    server['./'] = 'neu';
    assert.deepEqual(await sw.aktualisieren(), { neu: true });
    assert.equal((await sw.liste('2'))['./'], 'p=' + H('neu'));
  });

  test('1.13.0: Netzabbrüche zählen nicht als Prüfsummen-Versuch (Schutz läuft nicht nach 3 Funklöchern aus)', async () => {
    let antwort = 500;
    const server = {
      'version.json': '{"version":"2"}', './': '<html>', 'js/a.js': () => antwort,
      'dateien.json': mitPruef(['js/a.js'], { 'js/a.js': H('neu') }),
    };
    const sw = swStarten(server);
    for (let i = 0; i < 4; i++) assert.equal((await sw.aktualisieren()).neu, false, 'Serverfehler');
    antwort = 'alt'; // CDN liefert noch die alte Datei
    for (let i = 0; i < 3; i++) assert.equal((await sw.aktualisieren()).neu, false, `falsche Prüfsumme, Versuch ${i + 1}: abgelehnt`);
    assert.deepEqual(await sw.aktualisieren(), { neu: true }, 'erst nach drei echten Prüfsummen-Fehlern nachsichtig');
  });

  test('1.13.0: Speicherfehler im Service Worker → Datei kommt aus dem Netz statt gar nicht', async () => {
    const caches = cacheSpeicher();
    const sw = swStarten({ 'version.json': '{"version":"1"}', 'dateien.json': dateien(['js/a.js']), './': '<html>', 'js/a.js': 'a' }, caches);
    assert.deepEqual(await sw.aktualisieren(), { neu: true });
    caches.open = async () => { throw new Error('Speicher weg'); };
    caches.keys = async () => { throw new Error('Speicher weg'); };
    assert.equal(await sw.text('js/a.js'), 'a');
    await sw.navigieren(); // darf nicht scheitern
  });

  // ---------- 1.12.2: gemeinsamer Inhalts-Speicher (Abstürze beim Update auf dem iPhone, Lukas 20.12.2026) ----------
  test('1.12.2: Update kopiert nichts – nur geänderte Dateien werden geschrieben', async () => {
    const namen = Array.from({ length: 40 }, (_, i) => `assets/b${i}.webp`);
    const pruef = Object.fromEntries(namen.map((n) => [n, H(n)]));
    const server = { 'version.json': '{"version":"1"}', './': '<html>', 'js/a.js': 'a1', 'dateien.json': mitPruef(['js/a.js', ...namen], { ...pruef, 'js/a.js': H('a1') }) };
    for (const n of namen) server[n] = n;
    const caches = cacheSpeicher();
    const sw = swStarten(server, caches);
    await sw.aktualisieren();
    // Schreibzugriffe auf den Inhalts-Speicher beim zweiten Update zählen
    const m = caches.speicher.get('idlechurch-inhalt');
    let geschrieben = 0;
    const setzen = m.set.bind(m);
    m.set = (k, v) => { geschrieben++; return setzen(k, v); };
    Object.assign(server, { 'version.json': '{"version":"2"}', 'js/a.js': 'a2', 'dateien.json': mitPruef(['js/a.js', ...namen], { ...pruef, 'js/a.js': H('a2') }) });
    assert.deepEqual(await sw.aktualisieren(), { neu: true });
    assert.equal(geschrieben, 2, 'nur ./ und die geänderte Datei');
    assert.equal(sw.zaehler['assets/b7.webp'], 1);
    await sw.navigieren();
    assert.equal(await sw.text('js/a.js'), 'a2');
    assert.equal(await sw.text('assets/b7.webp'), 'assets/b7.webp');
  });

  test('1.12.2: abgebrochenes Laden behält den Fortschritt (auch Code mit passender Prüfsumme)', async () => {
    const server = {
      'version.json': '{"version":"2"}', './': '<html>', 'js/a.js': 'a', 'js/b.js': 500, 'assets/x.webp': 'x',
      'dateien.json': mitPruef(['js/a.js', 'assets/x.webp', 'js/b.js'], { 'js/a.js': H('a'), 'js/b.js': H('b'), 'assets/x.webp': H('x') }),
    };
    const caches = cacheSpeicher();
    await (await caches.open('idlechurch-meta')).put('aktuell', new Response('1'));
    const sw = swStarten(server, caches);
    assert.equal((await sw.aktualisieren()).neu, false);
    await new Promise((r) => setTimeout(r, 30)); // die parallel geladenen Dateien landen kurz nach dem ersten Fehler im Speicher
    await sw.navigieren(); // App neu geöffnet (z. B. nach einem Absturz): Fortschritt darf nicht aufgeräumt werden
    assert.ok(sw.inhalt().includes('js/a.js?p=' + H('a')), 'schon geladene Datei bleibt liegen');
    server['js/b.js'] = 'b';
    assert.deepEqual(await sw.aktualisieren(), { neu: true });
    assert.equal(sw.zaehler['js/a.js'], 1, 'geprüfter Code nicht noch einmal geladen');
    assert.equal(sw.zaehler['assets/x.webp'], 1);
    assert.equal(sw.zaehler['js/b.js'], 3, 'zwei Fehlversuche (Nachricht, Öffnen der App), dann geladen');
  });

  // Gerät mit Speicher eines Service Workers vor 1.12.2: „idlechurch-1“ + gemerkte Prüfsummen
  async function altesGeraet() {
    const caches = cacheSpeicher();
    const meta = await caches.open('idlechurch-meta');
    await meta.put('aktuell', new Response('1'));
    await meta.put('pruef', new Response(JSON.stringify({ version: '1', pruef: { 'js/a.js': H('a1'), 'js/b.js': H('b1'), 'assets/x.webp': H('x1') } })));
    const alt = await caches.open('idlechurch-1');
    await alt.put(BASIS, new Response('<html1>'));
    await alt.put(BASIS + 'js/a.js', new Response('a1'));
    await alt.put(BASIS + 'js/b.js', new Response('b1'));
    await alt.put(BASIS + 'assets/x.webp', new Response('x1'));
    return caches;
  }
  const alle = ['js/a.js', 'js/b.js', 'assets/x.webp'];

  test('1.12.2 Umstieg: laufende Version kommt weiter aus dem alten Speicher', async () => {
    const caches = await altesGeraet();
    const sw = swStarten({ 'version.json': '{"version":"1"}' }, caches);
    assert.deepEqual(await sw.aktualisieren(), { neu: false });
    assert.equal(await sw.text('js/a.js'), 'a1');
    assert.equal(await (await sw.navigieren().then(() => sw.holen(''))).text(), '<html1>');
    assert.equal(sw.zaehler['js/a.js'], undefined, 'kein Netzabruf');
    assert.ok(caches.speicher.has('idlechurch-1'));
  });

  // ab 1.20.5 (iPhone-Abstürze: alte Homebildschirm-App mit Dateien im alten Speicher stürzt ab, frische nicht):
  // nichts bleibt mehr im alten Speicher – beim Update wird alles einmal frisch aus dem Netz geladen, der alte gelöscht.
  test('1.20.5: Update auf einem alten Gerät lädt alles frisch in den Inhalts-Speicher, alter Speicher wird gelöscht', async () => {
    const caches = await altesGeraet();
    const server = {
      'version.json': '{"version":"2"}', './': '<html2>', 'js/a.js': 'a1', 'js/b.js': 'b2', 'assets/x.webp': 'x1',
      'dateien.json': mitPruef(alle, { 'js/a.js': H('a1'), 'js/b.js': H('b2'), 'assets/x.webp': H('x1') }),
    };
    const sw = swStarten(server, caches);
    assert.deepEqual(await sw.aktualisieren(), { neu: true });
    assert.equal(sw.zaehler['js/a.js'], 1, 'auch Unverändertes kommt einmal aus dem Netz');
    assert.equal(sw.zaehler['assets/x.webp'], 1);
    assert.equal(sw.zaehler['js/b.js'], 1);
    assert.equal((await sw.liste('2'))['js/a.js'], 'p=' + H('a1'));
    assert.ok(Object.values(await sw.liste('2')).every((ort) => !String(ort).startsWith('alt=')), 'kein Verweis auf den alten Speicher');
    assert.equal(await sw.text('js/b.js'), 'b1', 'bis zum Öffnen gilt die alte Version');
    assert.ok(caches.speicher.has('idlechurch-1'), 'die laufende Version braucht den alten Speicher noch');
    await sw.navigieren();
    assert.equal(await sw.version(), '2');
    assert.equal(await sw.text('js/a.js'), 'a1');
    assert.equal(await sw.text('js/b.js'), 'b2');
    assert.equal(await sw.text('assets/x.webp'), 'x1');
    assert.ok(!caches.speicher.has('idlechurch-1'), 'alter Speicher gelöscht');
    // Version 3: nur a.js ändert sich → nur a.js wird geladen
    Object.assign(server, { 'version.json': '{"version":"3"}', 'js/a.js': 'a3', 'dateien.json': mitPruef(alle, { 'js/a.js': H('a3'), 'js/b.js': H('b2'), 'assets/x.webp': H('x1') }) });
    assert.deepEqual(await sw.aktualisieren(), { neu: true });
    await sw.navigieren();
    assert.equal(await sw.text('js/a.js'), 'a3');
    assert.equal(sw.zaehler['js/a.js'], 2);
    assert.equal(sw.zaehler['assets/x.webp'], 1, 'liegt schon unter seiner Prüfsumme');
    assert.equal(sw.zaehler['js/b.js'], 1);
  });

  test('1.20.5: laufende Version zeigt noch auf den alten Speicher („alt=…“) → ohne neue Version frisch geladen, alter gelöscht', async () => {
    const caches = await altesGeraet();
    const meta = await caches.open('idlechurch-meta');
    await meta.put('aktuell', new Response('2'));
    await meta.put('liste-2', new Response(JSON.stringify({ version: '2', e: {
      [new URL(BASIS).pathname]: 'alt=1;' + H('<html1>'), [new URL(BASIS + 'js/a.js').pathname]: 'alt=1;' + H('a1'),
      [new URL(BASIS + 'js/b.js').pathname]: 'alt=1;' + H('b1'), [new URL(BASIS + 'assets/x.webp').pathname]: 'alt=1;' + H('x1'),
    } })));
    const server = {
      'version.json': '{"version":"2"}', './': '<html1>', 'index.html': '<html1>', 'js/a.js': 'a1', 'js/b.js': 'b1', 'assets/x.webp': 'x1',
      'dateien.json': mitPruef(alle, { 'js/a.js': H('a1'), 'js/b.js': H('b1'), 'assets/x.webp': H('x1') }),
    };
    const sw = swStarten(server, caches);
    assert.equal(await sw.text('js/a.js'), 'a1');
    assert.equal(sw.zaehler['js/a.js'], undefined, 'vor dem Ablösen aus dem alten Speicher');
    assert.deepEqual(await sw.aktualisieren(), { neu: false });
    assert.equal(sw.zaehler['js/a.js'], 1);
    assert.equal(sw.zaehler['assets/x.webp'], 1);
    assert.ok(Object.values(await sw.liste('2')).every((ort) => !String(ort).startsWith('alt=')));
    assert.ok(!caches.speicher.has('idlechurch-1'), 'alter Speicher gelöscht');
    assert.equal(await sw.text('js/a.js'), 'a1');
    assert.equal(await sw.text('assets/x.webp'), 'x1');
    assert.deepEqual(await sw.aktualisieren(), { neu: false });
    assert.equal(sw.zaehler['js/a.js'], 1, 'kein zweites Mal');
    await sw.navigieren();
    assert.equal(await sw.version(), '2');
    assert.equal(await sw.text('js/b.js'), 'b1');
  });

  test('1.20.5: Ablösen scheitert (offline) → laufende Version bleibt benutzbar, nächster Versuch setzt fort', async () => {
    const caches = await altesGeraet();
    const server = { 'version.json': '{"version":"1"}' }; // dateien.json fehlt → Laden scheitert
    const sw = swStarten(server, caches);
    assert.deepEqual(await sw.aktualisieren(), { neu: false });
    assert.equal(await sw.text('js/a.js'), 'a1');
    assert.ok(caches.speicher.has('idlechurch-1'));
    Object.assign(server, { './': '<html1>', 'js/a.js': 'a1', 'js/b.js': 'b1', 'assets/x.webp': 'x1', 'dateien.json': mitPruef(alle, { 'js/a.js': H('a1'), 'js/b.js': H('b1'), 'assets/x.webp': H('x1') }) });
    assert.deepEqual(await sw.aktualisieren(), { neu: false });
    assert.ok(!caches.speicher.has('idlechurch-1'), 'alter Speicher gelöscht');
    assert.equal(await sw.text('js/b.js'), 'b1');
    assert.equal(sw.zaehler['js/b.js'], 1);
  });

  test('1.12.2: Datei außerhalb der Liste wird nachgetragen; Version zurückgenommen → vorbereitete wird verworfen', async () => {
    const server = { 'version.json': '{"version":"1"}', './': '<html>', 'js/a.js': 'a', 'js/extra.js': 'e', 'dateien.json': mitPruef(['js/a.js'], { 'js/a.js': H('a') }) };
    const sw = swStarten(server);
    await sw.aktualisieren();
    assert.equal(await sw.text('js/extra.js'), 'e');
    assert.equal(await sw.text('js/extra.js'), 'e');
    assert.equal(sw.zaehler['js/extra.js'], 1);
    assert.equal((await sw.holen('assets/nix.webp')).status, 404);
    assert.equal((await sw.holen('assets/nix.webp')).status, 404);
    assert.equal(sw.zaehler['assets/nix.webp'], 1, 'fehlendes Bild gemerkt');
    Object.assign(server, { 'version.json': '{"version":"2"}', 'js/a.js': 'a2', 'dateien.json': mitPruef(['js/a.js'], { 'js/a.js': H('a2') }) });
    assert.deepEqual(await sw.aktualisieren(), { neu: true });
    server['version.json'] = '{"version":"1"}';
    assert.deepEqual(await sw.aktualisieren(), { neu: false });
    assert.equal(await sw.bereit(), null);
    await sw.navigieren();
    assert.equal(await sw.version(), '1');
    assert.equal(await sw.text('js/a.js'), 'a');
  });

  // ---------- js/system/update.js mit nachgebautem Browser ----------
  let nr = 0;
  async function updateLaden({ swAntwort = { neu: false }, metaStart = 'A', netzVersion = 'A', gesehen = null, controller = true } = {}) {
    const caches = cacheSpeicher();
    if (metaStart) await (await caches.open('idlechurch-meta')).put('aktuell', new Response(metaStart));
    const welt = { reload: 0, registriert: 0, sichtbar: [], gemeldet: [], swFragen: 0, intervalle: [] };
    const lokal = new Map([['idlechurch_dauerhaft', '{}']]);
    if (gesehen) lokal.set('idlechurch_version_gesehen', gesehen);
    const controllerObj = controller ? {
      postMessage: (_m, [port]) => { welt.swFragen++; port.postMessage(typeof swAntwort === 'function' ? swAntwort() : swAntwort); },
    } : null;
    const ersatz = {
      caches,
      navigator: { serviceWorker: { controller: controllerObj, register: async () => { welt.registriert++; } } },
      document: { hidden: false, addEventListener: (art, fn) => { if (art === 'visibilitychange') welt.sichtbar.push(fn); } },
      localStorage: { getItem: (k) => lokal.get(k) ?? null, setItem: (k, v) => lokal.set(k, String(v)) },
      location: { reload: () => { welt.reload++; } },
      fetch: async () => new Response(JSON.stringify({ version: netzVersion }), { status: 200 }),
      window: { isSecureContext: true },
      setInterval: (fn, ms) => { welt.intervalle.push({ fn, ms, aktiv: true }); return welt.intervalle.length; },
      clearInterval: (id) => { if (welt.intervalle[id - 1]) welt.intervalle[id - 1].aktiv = false; },
    };
    const alt = {};
    for (const [k, v] of Object.entries(ersatz)) {
      alt[k] = Object.getOwnPropertyDescriptor(globalThis, k);
      Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true });
    }
    const zurueck = () => { for (const [k, d] of Object.entries(alt)) { if (d) Object.defineProperty(globalThis, k, d); else delete globalThis[k]; } };
    const modul = await import(`../js/system/update.js?test=${++nr}`);
    return { modul, welt, caches, lokal, zurueck };
  }
  const ruhe = () => new Promise((r) => setTimeout(r, 20));

  // ab 0.89.0: App kurz weg / lange weg simulieren (hidden → sichtbar, Uhr vorstellen)
  const MIN = 60 * 1000;
  async function wegUndZurueck(u, ms) {
    const echt = Date.now;
    globalThis.document.hidden = true;
    u.welt.sichtbar.forEach((f) => f());
    const ab = echt();
    Date.now = () => ab + ms;
    try {
      globalThis.document.hidden = false;
      u.welt.sichtbar.forEach((f) => f());
      await ruhe();
    } finally { Date.now = echt; }
  }

  test('0.89.0: neue Version im Spiel → kein Neuladen, auch nicht beim kurzen Zurückholen oder alle 5 min', async () => {
    const u = await updateLaden({ swAntwort: { neu: true } });
    try {
      let gespeichert = 0;
      await u.modul.updatesEinrichten(() => { gespeichert++; });
      await ruhe();
      u.welt.intervalle.forEach((i) => i.fn());
      await ruhe();
      await wegUndZurueck(u, 29 * MIN);
      assert.equal(u.welt.reload, 0);
      assert.equal(gespeichert, 0);
    } finally { u.zurueck(); }
  });

  test('0.89.0: mindestens 30 min weg und Update bereit → beim Zurückholen speichern und neu laden', async () => {
    const u = await updateLaden({ swAntwort: { neu: false } });
    try {
      let gespeichert = 0;
      await u.modul.updatesEinrichten(() => { gespeichert++; });
      await ruhe();
      await wegUndZurueck(u, 31 * MIN);
      assert.equal(u.welt.reload, 0, 'nichts bereit → kein Neuladen');
      await (await u.caches.open('idlechurch-meta')).put('bereit', new Response('B')); // SW hat vorbereitet
      await wegUndZurueck(u, 30 * MIN);
      assert.equal(u.welt.reload, 1);
      assert.equal(gespeichert, 1, 'vor dem Neuladen gespeichert');
    } finally { u.zurueck(); }
  });

  test('0.89.0: Fenster beim Weggehen offen → auch nach 30 min nicht neu laden', async () => {
    const u = await updateLaden({ swAntwort: { neu: true } });
    try {
      let fensterOffen = true;
      await u.modul.updatesEinrichten(() => {}, () => !fensterOffen);
      await ruhe();
      await wegUndZurueck(u, 60 * MIN);
      assert.equal(u.welt.reload, 0);
      fensterOffen = false;
      await wegUndZurueck(u, 60 * MIN);
      assert.equal(u.welt.reload, 1);
    } finally { u.zurueck(); }
  });

  test('0.89.0: Wechsel Hauptmap ↔ Event/Koop lädt die Seite neu (navigate → Service Worker schaltet auf bereites Update um)', () => {
    const lies = (d) => readFileSync(new URL(`../js/${d}`, import.meta.url), 'utf8');
    assert.match(lies('main.js'), /setItem\('idlechurch_modus', e\.id\);[\s\S]{0,120}location\.reload\(\)/);
    // ab 1.26.0: Koop und Match-Spiel wechseln über dieselbe Funktion
    assert.match(lies('main.js'), /function modusWechseln\(modus\) \{[\s\S]{0,200}setItem\('idlechurch_modus', modus\);[\s\S]{0,120}location\.reload\(\)/);
    assert.match(lies('main.js'), /wechseln: \(\) => modusWechseln\(KOOP_MODUS\)/);
    assert.match(lies('match.js'), /function zurKirche\(\) \{[\s\S]{0,200}location\.reload\(\)/);
    assert.match(lies('event.js'), /function zurueckZumSpiel\(\) \{[\s\S]{0,250}location\.reload\(\)/);
    assert.match(lies('koop.js'), /function zurueckZumSpiel\(\) \{[\s\S]{0,200}location\.reload\(\)/);
  });

  test('0.89.0: keine Meldung „Spiel aktualisiert“ mehr', () => {
    const main = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
    const ev = readFileSync(new URL('../js/event.js', import.meta.url), 'utf8');
    assert.ok(!/updateMelden/.test(main) && !/updateMelden/.test(ev));
    assert.equal(TEXTE.update, undefined); // ab 1.13.0: alter Archiv-Block entfernt
  });

  test('0.35.2 B4: Fehler/Zeitablauf des Service Workers zählt nicht als neue Version', async () => {
    const u = await updateLaden({ swAntwort: { neu: false, fehler: true }, metaStart: 'A', netzVersion: 'B' });
    try {
      await u.modul.updatesEinrichten(() => {});
      await ruhe();
      await wegUndZurueck(u, 60 * MIN);
      assert.equal(u.welt.reload, 0);
      await (await u.caches.open('idlechurch-meta')).put('aktuell', new Response('B')); // andere Seite hat umgeschaltet
      await wegUndZurueck(u, 60 * MIN);
      assert.equal(u.welt.reload, 1, 'spätere Umschaltung wird trotzdem erkannt');
    } finally { u.zurueck(); }
  });

  test('0.35.2 B1: notfallUpdate lädt bei neuer Version neu, ohne zu speichern; nur einmal eingerichtet', async () => {
    const u = await updateLaden({ swAntwort: { neu: true } });
    try {
      await u.modul.notfallUpdate();
      await ruhe();
      assert.equal(u.welt.reload, 1);
      await u.modul.updatesEinrichten(() => { throw new Error('darf nicht laufen'); });
      assert.equal(u.welt.registriert, 1, 'Service Worker nur einmal angemeldet');
    } finally { u.zurueck(); }
  });

  test('0.35.2 B1: notfallUpdate ohne neue Version lädt nicht neu (keine Neulade-Schleife)', async () => {
    const u = await updateLaden({ swAntwort: { neu: false } });
    try {
      await u.modul.notfallUpdate();
      await ruhe();
      u.welt.sichtbar.forEach((f) => f());
      await ruhe();
      assert.equal(u.welt.reload, 0);
    } finally { u.zurueck(); }
  });

  test('0.35.2: ohne Service Worker wird wie bisher version.json verglichen', async () => {
    let netz = 'A';
    const u = await updateLaden({ controller: false, metaStart: null });
    try {
      globalThis.fetch = async () => new Response(JSON.stringify({ version: netz }), { status: 200 });
      await u.modul.updatesEinrichten(() => {});
      await ruhe();
      assert.equal(u.welt.reload, 0);
      netz = 'B';
      u.welt.sichtbar.forEach((f) => f());
      await ruhe();
      assert.equal(u.welt.reload, 0, 'ab 0.89.0: nicht mitten im Spiel');
      await wegUndZurueck(u, 30 * MIN);
      assert.equal(u.welt.reload, 1);
    } finally { u.zurueck(); }
  });

  test('0.35.2 B1: start.js fängt einen Absturz von main.js/event.js ab', () => {
    const start = readFileSync(new URL('../js/start.js', import.meta.url), 'utf8');
    assert.match(start, /import \{ notfallUpdate \} from '\.\/system\/update\.js'/);
    // nur update.js fest importiert – alles andere (auch logik/events.js) wird abgefangen nachgeladen
    assert.equal((start.match(/^import /gm) || []).length, 1, 'genau ein fester Import');
    assert.match(start, /async function starten\(\)[\s\S]*await import\('\.\/logik\/events\.js'\)/);
    assert.match(start, /await import\('\.\/main\.js'\)/);
    assert.match(start, /await import\('\.\/event\.js'\)/);
    assert.match(start, /starten\(\)\.catch\([\s\S]*notfallUpdate\(\)/);
  });
}

// ===== ab 0.40.1 (Wunsch Lukas): kleiner Hinweis statt Fenster, „Neuigkeiten“ nur nach Freigabe =====
test('0.40.1: Neuigkeiten-Meldung standardmäßig aus', () => {
  const M = TEXTE.neuigkeitenMeldung;
  assert.ok(typeof M.titel === 'string' && M.titel.length > 0); // ab 1.0.0: eigener Titel („Version 1.0 - Es werde Licht.“, Lukas)
  assert.ok(M.id === null || (typeof M.id === 'string' && M.punkte.length > 0), 'freigegebene Meldung braucht Stichpunkte');
});
