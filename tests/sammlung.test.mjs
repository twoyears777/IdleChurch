// Kartenübersicht sortieren und zuklappen (ab 0.10.0-8). Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kartenSortieren, sortierungWaehlen, kategorieUmschalten, ansichtLaden, ansichtSpeichern, ansichtPruefen, neueAnsicht } from '../js/logik/sammlung.js';
import { saeen } from './hilfen.mjs';
const zufall = saeen(); // fester Seed: Tests hängen nicht vom echten Zufall ab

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
  assert.deepEqual([a.sortierung, a.richtung], ['nummer', 'auf']);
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
