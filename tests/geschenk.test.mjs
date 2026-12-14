// Tests für 0.62.1: Geschenke per persönlicher Meldung (Segen + Karten, nur einmal). Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { neuerLauf, neuDauerhaft, ergaenzen, startMitarbeiter } from '../js/logik/speicher.js';
import { hatGeschenk, geschenkErhalten, geschenkGeben, geschenkeErgaenzen } from '../js/logik/geschenk.js';

const FEST = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id);
const neu = () => {
  const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  startMitarbeiter(z.lauf, z.dauerhaft);
  return z;
};
const JONA = { id: 7, titel: 'T', text: 'x', segen: 50, karten: [{ art: 'charakter', id: 'jona', anzahl: 5 }] };

test('Meldung ohne Segen/Karten ist kein Geschenk', () => {
  assert.equal(hatGeschenk({ id: 1, titel: 'T', text: 'x' }), false);
  assert.equal(hatGeschenk({ id: 1, segen: 0, karten: [] }), false);
  assert.equal(hatGeschenk({ id: 1, karten: [{ art: 'charakter', id: 'gibtsnicht', anzahl: 3 }] }), false);
  assert.equal(geschenkGeben(neu(), { id: 1, titel: 'T', text: 'x' }), null);
});

test('5x Jona + 50 Segen: Jona neu (1. Karte schaltet frei), 4 Karten, Segen genau +50', () => {
  const z = neu();
  z.dauerhaft.segen = 87;
  const g = geschenkGeben(z, JONA);
  assert.equal(g.segen, 50);
  assert.equal(z.dauerhaft.segen, 137);
  assert.deepEqual(g.karten, [{ art: 'charakter', id: 'jona', anzahl: 5, neu: true }]);
  assert.equal(z.dauerhaft.mitarbeiter.jona.anzahl, 4);
});

test('Jona schon da: alle 5 Karten zählen', () => {
  const z = neu();
  z.dauerhaft.mitarbeiter.jona = { level: 1, anzahl: 4 };
  geschenkGeben(z, JONA);
  assert.equal(z.dauerhaft.mitarbeiter.jona.anzahl, 9);
});

test('Geschenk kommt nur einmal an (auch nach Speichern/Laden)', () => {
  const z = neu();
  geschenkGeben(z, JONA);
  assert.equal(geschenkErhalten(z, 7), true);
  const segen = z.dauerhaft.segen;
  assert.equal(geschenkGeben(z, JONA), null);
  assert.equal(geschenkGeben(z, { ...JONA, id: '7' }), null);
  assert.equal(z.dauerhaft.segen, segen);
  const d = JSON.parse(JSON.stringify(z.dauerhaft));
  geschenkeErgaenzen(d);
  assert.deepEqual(d.geschenke, [7]);
});

test('Unsinnige Werte werden begrenzt bzw. ignoriert', () => {
  const z = neu();
  z.dauerhaft.segen = 0;
  const g = geschenkGeben(z, { id: 9, segen: 1e12, karten: [{ art: 'charakter', id: 'jona', anzahl: 1e9 }, { art: 'x', id: 'jona', anzahl: 1 }, null] });
  assert.equal(g.segen, 100000);
  assert.equal(z.dauerhaft.mitarbeiter.jona.anzahl, 99);
});

test('Alte Spielstände ohne Geschenke-Liste', () => {
  const d = {};
  geschenkeErgaenzen(d);
  assert.deepEqual(d.geschenke, []);
  const e = { geschenke: ['3', 'x', -1, 4] };
  geschenkeErgaenzen(e);
  assert.deepEqual(e.geschenke, [3, 4]);
});

test('1.1.0: Meldung setzt Jesus-/Geist-Abklingzeit zurück (nur einmal, unbekannte Namen zählen nicht)', () => {
  const z = neu();
  z.dauerhaft.jesusZuletzt = 1_000_000;
  assert.equal(hatGeschenk({ id: 9, reset: 'gibtsnicht' }), false);
  assert.equal(hatGeschenk({ id: 9, reset: 'jesus' }), true);
  const g = geschenkGeben(z, { id: 9, titel: 'T', text: 'x', reset: 'jesus' });
  assert.deepEqual([g.segen, g.karten.length, g.reset], [0, 0, 'jesus']);
  assert.equal(z.dauerhaft.jesusZuletzt, 0);
  z.dauerhaft.jesusZuletzt = 5;
  assert.equal(geschenkGeben(z, { id: 9, reset: 'jesus' }), null, 'zweites Mal nichts');
  assert.equal(z.dauerhaft.jesusZuletzt, 5);
  z.dauerhaft.geistZuletzt = 7;
  geschenkGeben(z, { id: 10, reset: 'geist' });
  assert.equal(z.dauerhaft.geistZuletzt, 0);
});
