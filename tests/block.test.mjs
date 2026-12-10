// Tests 0.90.0: Kurz-Event „Dirt-Kirche“ (block-2026, Wunsch Lukas 10.12.2026) – Werte wie Kritzel ohne Event-Karten,
// Termintausch (Dirt zuerst, Kritzel danach), Texte, Bilder, Weg aus Blöcken, eigene Musik optional.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { EVENTS, eventFuer } from '../js/inhalte/events/index.js';
import { zeitMs, laufendeEvents, angekuendigteEvents, belohnungZeit, testerSetzen } from '../js/logik/events.js';
import { schalterSetzen, eventSchalter } from '../js/logik/schalter.js';
import { SCHALTER } from '../js/inhalte/schalter.js';
import { eventTexte } from '../js/ansicht/eventtexte.js';
import { EVENT_WELT } from '../design/eventwelt.js';
import { EVENT_BILDER } from '../design/assets.js';
import { wegBloeckeSvg } from '../design/gebaeude.js';
import { KARTE_MASSE } from '../design/aussehen.js';

const wurzel = new URL('..', import.meta.url);
const da = (p) => existsSync(new URL(p, wurzel));
const B = eventFuer('block-2026');
const K = eventFuer('kritzel-2026');
const ids = (liste) => liste.map((e) => e.id).sort();

test('0.90.0 Dirt-Kirche: Werte wie Kritzel, ohne Event-Charakter, Truhe, Kalender und Karten (Lukas)', () => {
  assert.ok(B);
  assert.equal(B.bilder, 'block');
  for (const f of ['bauenKosten', 'quests', 'questTruhe', 'schlitten']) assert.deepEqual(B[f], K[f], f);
  assert.deepEqual(B.charaktere, []);
  assert.equal(B.truhe, null);
  assert.equal(B.kalender, null);
  assert.equal(B.countdown, true);
  assert.equal(B.abzeichen, false);
  assert.deepEqual(B.ministries.map((m) => m.bildVon), K.ministries.map((m) => m.bildVon));
  // Belohnungen vorläufig: nur Segen 300/250/200/150/100/50 (Lukas entscheidet noch)
  assert.deepEqual(B.belohnungen.map((b) => [b.bis, b.segen]), [[1, 300], [2, 250], [3, 200], [10, 150], [50, 100], [null, 50]]);
  for (const b of B.belohnungen) { assert.equal(b.karten, undefined); assert.equal(b.episch, undefined); assert.equal(b.ultra, 0); }
});

test('0.90.0 Termintausch (Lukas 10.12.2026): Dirt 12.–14.12., Kritzel 15.–17.12., beide Schalter aus der Voreinstellung aus', () => {
  assert.deepEqual([B.start, B.ende, B.ranglisteEnde, B.belohnungBis], ['2026-12-12T18:00:00+01:00', '2026-12-14T18:00:00+01:00', '2026-12-14T18:00:00+01:00', '2026-12-21T00:00:00+01:00']);
  assert.deepEqual([B.testStart, B.ankuendigungAb], ['2026-12-10T12:00:00+01:00', '2026-12-10T12:00:00+01:00']);
  assert.deepEqual([K.start, K.ende, K.ranglisteEnde, K.belohnungBis], ['2026-12-15T18:00:00+01:00', '2026-12-17T18:00:00+01:00', '2026-12-17T18:00:00+01:00', '2026-12-24T00:00:00+01:00']);
  assert.equal(SCHALTER.voreinstellung[eventSchalter('block-2026')], false);
  assert.equal(SCHALTER.voreinstellung[eventSchalter('kritzel-2026')], false);
});

test('0.90.0: Kurz-Events (bis 72 h) überschneiden sich nicht', () => {
  const kurz = EVENTS.filter((e) => zeitMs(e.ende) - zeitMs(e.start) <= 72 * 3600e3);
  assert.ok(kurz.length >= 4);
  for (const a of kurz) for (const b of kurz) {
    if (a === b) continue;
    assert.ok(zeitMs(a.ende) <= zeitMs(b.start) || zeitMs(b.ende) <= zeitMs(a.start), `${a.id} überschneidet ${b.id}`);
  }
});

test('0.90.0: Uhr vorgestellt – welches Event läuft, welches ist angekündigt (Schalter an, kein Tester)', () => {
  testerSetzen(false);
  schalterSetzen({ [eventSchalter('block-2026')]: true, [eventSchalter('kritzel-2026')]: true });
  const t = (s) => zeitMs(s);
  // 11.12.: Eisdisco läuft noch, Dirt und Kritzel angekündigt
  assert.deepEqual(ids(laufendeEvents(t('2026-12-11T12:00:00+01:00'))), ['eisdisco-2026', 'weihnachten-2026']);
  assert.deepEqual(ids(angekuendigteEvents(t('2026-12-11T12:00:00+01:00'))), ['block-2026', 'kritzel-2026']);
  // 13.12.: Dirt läuft, Kritzel weiter angekündigt
  assert.deepEqual(ids(laufendeEvents(t('2026-12-13T12:00:00+01:00'))), ['block-2026', 'weihnachten-2026']);
  assert.deepEqual(ids(angekuendigteEvents(t('2026-12-13T12:00:00+01:00'))), ['kritzel-2026']);
  // 14.12. 20 Uhr: Pause – Dirt vorbei (Belohnung abholbar), Kritzel angekündigt
  assert.deepEqual(ids(laufendeEvents(t('2026-12-14T20:00:00+01:00'))), ['weihnachten-2026']);
  assert.deepEqual(ids(angekuendigteEvents(t('2026-12-14T20:00:00+01:00'))), ['kritzel-2026']);
  assert.equal(belohnungZeit(B, t('2026-12-14T20:00:00+01:00')), true);
  // 16.12.: Kritzel läuft, nichts mehr angekündigt
  assert.deepEqual(ids(laufendeEvents(t('2026-12-16T12:00:00+01:00'))), ['kritzel-2026', 'weihnachten-2026']);
  assert.deepEqual(ids(angekuendigteEvents(t('2026-12-16T12:00:00+01:00'))), []);
  // Schalter aus (Voreinstellung): Dirt weder angekündigt noch laufend
  schalterSetzen(null);
  assert.ok(!ids(angekuendigteEvents(t('2026-12-11T12:00:00+01:00'))).includes('block-2026'));
  assert.ok(!ids(laufendeEvents(t('2026-12-13T12:00:00+01:00'))).includes('block-2026'));
});

test('0.90.0: Texte der Dirt-Kirche – Name, alle Ministries, Termine aus den Zeiten', () => {
  const t = eventTexte(B);
  assert.equal(t.titel, 'Dirt-Kirche');
  assert.equal(t.sterne, 'Klötzchen');
  for (const m of B.ministries) assert.ok(t.ministries[m.id], m.id);
  assert.equal(t.bald.schild, 'Sa 18:00');
  assert.match(t.bald.text, /Samstag, 12\.12\. um 18:00 Uhr/);
  assert.match(t.info.ende, /am 14\.12\. um 18:00 Uhr.*bis 20\.12\. abholen/);
  const k = eventTexte(K);
  assert.equal(k.bald.schild, 'Di 18:00');
  assert.match(k.info.ende, /am 17\.12\. um 18:00 Uhr.*bis 23\.12\. abholen/);
});

test('0.90.0: Bilder der Dirt-Kirche – alle eingetragenen Dateien, Baustellen, Knopf und Deko gibt es', () => {
  const E = EVENT_BILDER.block;
  assert.equal(E.skizzen, true);
  for (const d of E.dateien) assert.ok(da(E.ordner + d), d);
  for (const m of B.ministries) {
    assert.ok(E.dateien.includes(`ministries/${m.bildVon}/gebaeude.webp`), m.bildVon);
    assert.ok(da(`${E.ordner}ministries/${m.bildVon}/gebaeude-skizze.webp`), m.bildVon);
  }
  assert.ok(da('assets/events/block/ui/event.webp'));
  const W = EVENT_WELT.block;
  for (const k of W.deko) assert.ok(da(`assets/deko/${k.bild}`), k.bild);
  assert.ok(new Set(W.deko.map((k) => k.bild)).size >= 25, 'mindestens 25 verschiedene Motive');
  // ein Bild ist entweder Sprite (zwei Bilder) oder Einzelbild – nie beides gemischt
  const SPRITE = ['blaettern', 'wechseln', 'laufen'];
  const art = new Map();
  for (const k of W.deko) {
    const s = SPRITE.includes(k.anim?.art);
    assert.ok(!art.has(k.bild) || art.get(k.bild) === s, `${k.bild}: mal Sprite, mal Einzelbild`);
    art.set(k.bild, s);
  }
  assert.ok(W.musik === null || (Array.isArray(W.musik) && W.musik.every((p) => p.startsWith('musik/'))));
});

test('0.90.0: Weg aus Blöcken – gleich breite Zeilen auf dem Raster, die Treppe hängt zusammen; andere Welten ohne', () => {
  const art = EVENT_WELT.block.wegBloecke;
  const wegX = (y) => 195 + 80 * Math.cos(Math.PI * y / 200);
  const svg = wegBloeckeSvg(390, 1900, wegX, KARTE_MASSE, art);
  const d = /class="wb-flaeche" d="([^"]+)"/.exec(svg)[1];
  const zeilen = [...d.matchAll(/M(-?[\d.]+) (-?[\d.]+)h(-?[\d.]+)v/g)].map((m) => ({ l: +m[1], y: +m[2], w: +m[3] }));
  assert.ok(zeilen.length > 100);
  for (const [i, z] of zeilen.entries()) {
    assert.equal(z.w, art.bloecke * art.kachel);
    assert.equal(z.l % art.kachel, 0, 'auf dem Blockraster');
    if (i) { const v = zeilen[i - 1]; assert.ok(z.l < v.l + v.w && v.l < z.l + z.w, `Zeile ${i} hängt nicht an`); assert.equal(z.y - v.y, art.kachel); }
  }
  assert.match(svg, /weg-bloecke/);
  for (const [name, w] of Object.entries(EVENT_WELT)) if (name !== 'block') assert.equal(w.wegBloecke, undefined, name);
});
