// Kartenübersicht sortieren und zuklappen (ab 0.10.0-8). Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { albumStand, albumGruppen, albumListe, kartenSortieren, sortierungWaehlen, kategorieUmschalten, ansichtLaden, ansichtSpeichern, ansichtPruefen, neueAnsicht } from '../js/logik/sammlung.js';
import { saeen } from './hilfen.mjs';
saeen(); // fester Seed: Tests hängen nicht vom echten Zufall ab

const karten = [
  { id: 'a', nr: 1, level: 2, seltenheit: 'gewoehnlich' },
  { id: 'b', nr: 2, level: 5, seltenheit: 'gewoehnlich' },
  { id: 'c', nr: 3, level: 2, seltenheit: 'selten' },
  { id: 'd', nr: 4, level: 1, seltenheit: 'selten' },
];
const ids = (l) => l.map((k) => k.id).join('');

test('Sortieren nach Level, Seltenheit und Nummer, bei Gleichstand nach Nummer', () => {
  assert.equal(ids(kartenSortieren(karten, 'level', 'ab')), 'bacd');
  assert.equal(ids(kartenSortieren(karten, 'level', 'auf')), 'dacb');
  assert.equal(ids(kartenSortieren(karten, 'seltenheit', 'ab')), 'cdab');
  assert.equal(ids(kartenSortieren(karten, 'seltenheit', 'auf')), 'abcd');
  assert.equal(ids(kartenSortieren(karten, 'nummer', 'ab')), 'dcba');
  assert.equal(ids(kartenSortieren(karten, 'nummer', 'auf')), 'abcd');
  assert.equal(ids(karten), 'abcd', 'Originalliste bleibt unverändert');
});

test('Gleicher Knopf dreht die Richtung um, anderer Knopf startet mit seiner Richtung', () => {
  let a = neueAnsicht();
  assert.deepEqual([a.sortierung, a.richtung], ['seltenheit', 'auf']); // ab 0.37.0: Album nach Seltenheit
  a = sortierungWaehlen(a, 'nummer');
  assert.equal(a.richtung, 'auf');
  a = sortierungWaehlen(a, 'nummer');
  assert.equal(a.richtung, 'ab');
  a = sortierungWaehlen(a, 'level');
  assert.deepEqual([a.sortierung, a.richtung], ['level', 'ab']);
  a = sortierungWaehlen(a, 'level');
  assert.equal(a.richtung, 'auf');
  assert.equal(sortierungWaehlen(a, 'quatsch'), a);
});

test('Kategorien klappen getrennt auf und zu', () => {
  let a = kategorieUmschalten(neueAnsicht(), 'ministry');
  assert.deepEqual(a.zu, { ministry: true, charakter: false });
  a = kategorieUmschalten(a, 'charakter');
  a = kategorieUmschalten(a, 'ministry');
  assert.deepEqual(a.zu, { ministry: false, charakter: true });
});

test('Einstellung wird gemerkt und kaputte Werte werden ersetzt', () => {
  const daten = new Map();
  const speicher = { getItem: (k) => daten.get(k) ?? null, setItem: (k, v) => daten.set(k, v) };
  assert.deepEqual(ansichtLaden(speicher), neueAnsicht());
  const a = kategorieUmschalten(sortierungWaehlen(neueAnsicht(), 'seltenheit'), 'charakter');
  assert.ok(ansichtSpeichern(a, speicher));
  assert.deepEqual(ansichtLaden(speicher), a);
  daten.set('idlechurch_ansicht', '{kaputt');
  assert.deepEqual(ansichtLaden(speicher), neueAnsicht());
  assert.deepEqual(ansichtPruefen({ sortierung: 'x', zu: { ministry: 'ja' } }), neueAnsicht());
  assert.deepEqual(ansichtLaden(null), neueAnsicht());
});

// ab 0.37.0: Sammelalbum
const album = [
  { nr: 1, level: 3, seltenheit: 'gewoehnlich', frei: true, bereit: true },
  { nr: 2, level: 1, seltenheit: 'gewoehnlich', frei: false },
  { nr: 3, level: 5, seltenheit: 'selten', frei: true, bereit: false },
  { nr: 4, level: 1, seltenheit: 'gewoehnlich', frei: true, bereit: false },
];

test('Album: Gesamtstand zählt nur gefundene Karten', () => {
  assert.deepEqual(albumStand(album), { frei: 3, gesamt: 4, anteil: 0.75, levelSumme: 9, bereit: 1 });
  assert.equal(albumStand([]).anteil, 0);
});

test('Album: Gruppen je Seltenheit, gefundene zuerst, komplett erkannt', () => {
  const g = albumGruppen(album);
  assert.deepEqual(g.map((x) => x.seltenheit), ['gewoehnlich', 'selten']);
  assert.deepEqual(g[0].eintraege.map((e) => e.nr), [1, 4, 2]);
  assert.deepEqual([g[0].frei, g[0].gesamt, g[0].komplett, g[1].komplett], [2, 3, false, true]);
  assert.deepEqual(albumGruppen(album, 'ab').map((x) => x.seltenheit), ['selten', 'gewoehnlich']);
});

test('Album: flache Liste, fehlende Karten immer hinten', () => {
  assert.deepEqual(albumListe(album, 'level', 'ab').map((e) => e.nr), [3, 1, 4, 2]);
  assert.deepEqual(albumListe(album, 'nummer', 'ab').map((e) => e.nr), [4, 3, 1, 2]);
});
