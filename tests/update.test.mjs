// Tests zu update (zusammengelegt aus tests/neu026-update-meldung, neu0352-update). Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TEXTE } from '../js/inhalte/texte.js';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { saeen } from './hilfen.mjs';
saeen(); // fester Seed: Tests hängen nicht vom echten Zufall ab

// ===== aus neu026-update-meldung.test.mjs =====
{
  // Tests für 0.26.0: Update-Meldung mit Neuigkeiten. Ausführen: npm test

  test('Neuigkeiten: Stichpunkte je Version, ohne Hotfix-Zähler', () => {
    assert.equal(TEXTE.update.punkteFuer('0.26.0-3').length, 3);
    assert.deepEqual(TEXTE.update.punkteFuer('0.26.0'), TEXTE.update.neuigkeiten['0.26.0']);
  });

  test('Neuigkeiten: unbekannte Version → leer', () => {
    assert.deepEqual(TEXTE.update.punkteFuer('0.0.1'), []);
    assert.deepEqual(TEXTE.update.punkteFuer(null), []);
  });
}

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
    const fetch = async (url) => {
      const pfad = new URL(url).pathname.replace('/IdleChurch/', '').replace(/^$/, './') || './';
      zaehler[pfad] = (zaehler[pfad] || 0) + 1;
      let inhalt = server[pfad];
      if (typeof inhalt === 'function') inhalt = inhalt(url); // ab 0.36.0: Antwort je Abruf (z. B. veraltetes CDN)
      if (inhalt === undefined) return new Response('', { status: 404 });
      if (typeof inhalt === 'number') return new Response('', { status: inhalt });
      return new Response(inhalt, { status: 200 });
    };
    const self = {
      registration: { scope: BASIS },
      location: { origin: 'https://beispiel.test' },
      addEventListener: (art, fn) => { handler[art] = fn; },
      skipWaiting() {},
      clients: { claim: async () => {} },
    };
    const wartezeiten = []; // setTimeout im SW: Wartezeit merken, im Test sofort ausführen
    const kontext = vm.createContext({ self, caches, fetch, Response, URL, Date, Promise, Error, crypto: globalThis.crypto,
      setTimeout: (fn, ms) => { wartezeiten.push(ms); return setTimeout(fn, 0); } });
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
    return { caches, zaehler, aktualisieren, navigieren, version, bereit, wartezeiten };
  }

  const dateien = (liste) => JSON.stringify({ dateien: liste });

  test('0.35.2 B2: fehlendes Bild bricht das Update nicht ab, wird als „fehlt“ gemerkt', async () => {
    const sw = swStarten({
      'version.json': '{"version":"2"}', 'dateien.json': dateien(['js/a.js', 'assets/fehlt.webp']), './': '<html>', 'js/a.js': 'x',
    });
    assert.deepEqual(await sw.aktualisieren(), { neu: true });
    assert.equal(await sw.version(), '2');
    const c = await sw.caches.open('idlechurch-2');
    const bild = await c.match(BASIS + 'assets/fehlt.webp');
    assert.equal(bild.headers.get('x-idlechurch-fehlt'), '1');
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
    assert.ok(caches.speicher.has('idlechurch-1'), 'ab 0.89.0: laufende Version bleibt bis zum Öffnen');
    await sw.navigieren();
    const c = await caches.open('idlechurch-2');
    assert.equal(await (await c.match(BASIS + 'js/a.js')).text(), 'a1');
    assert.equal(await (await c.match(BASIS + 'js/b.js')).text(), 'b2');
    assert.ok(!caches.speicher.has('idlechurch-1'), 'alter Speicher danach gelöscht');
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
    assert.equal(await (await (await caches.open('idlechurch-2')).match(BASIS + 'js/a.js')).text(), 'a');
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
    assert.equal(sw.zaehler['assets/x.webp'], 2, '„fehlt“-Eintrag wird nicht übernommen, Bild neu angefragt');
    assert.equal(await (await (await caches.open('idlechurch-4')).match(BASIS + 'assets/x.webp')).text(), 'x');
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
    assert.equal(await (await (await caches.open('idlechurch-2')).match(BASIS + 'js/a.js')).text(), 'neu');
    let gemerkt = JSON.parse(await (await (await caches.open('idlechurch-meta')).match('pruef')).text());
    assert.equal(gemerkt.pruef['js/a.js'], H('neu'), 'nach erfolgreichem Nachladen gemerkt');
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
    gemerkt = JSON.parse(await (await (await caches.open('idlechurch-meta')).match('pruef')).text());
    assert.equal(gemerkt.pruef['js/a.js'], undefined, 'passt nicht → nicht gemerkt, beim nächsten Update wieder laden');
  });

  test('0.36.0 Prüfsummen: dateien.json ohne „pruef“ (altes Format) funktioniert wie vorher', async () => {
    const sw = swStarten({ 'version.json': '{"version":"2"}', 'dateien.json': dateien(['js/a.js']), './': '<html>', 'js/a.js': 'a' });
    assert.deepEqual(await sw.aktualisieren(), { neu: true });
    assert.equal(sw.zaehler['js/a.js'], 1);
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
    assert.match(lies('main.js'), /setItem\('idlechurch_modus', KOOP_MODUS\);[\s\S]{0,120}location\.reload\(\)/);
    assert.match(lies('event.js'), /function zurueckZumSpiel\(\) \{[\s\S]{0,250}location\.reload\(\)/);
    assert.match(lies('koop.js'), /function zurueckZumSpiel\(\) \{[\s\S]{0,200}location\.reload\(\)/);
  });

  test('0.89.0: keine Meldung „Spiel aktualisiert“ mehr', () => {
    const main = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
    const ev = readFileSync(new URL('../js/event.js', import.meta.url), 'utf8');
    assert.ok(!/updateMelden/.test(main) && !/updateMelden/.test(ev));
    assert.equal(TEXTE.update.titel, undefined);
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
