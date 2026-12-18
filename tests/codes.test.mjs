// Bonus-Codes per QR (ab 0.93.0)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { codeAusText, codeAusSuche, ohneCode, codeEinloesen, codesErgaenzen } from '../js/logik/codes.js';

const vor = Date.parse('2026-12-11T20:00:00+01:00');
const nach = Date.parse('2026-12-12T00:00:01+01:00');
const neu = () => ({ dauerhaft: { segen: 5, codes: [] } });

test('Code aus QR-Text und Adresse lesen', () => {
  assert.equal(codeAusText('https://twoyears777.github.io/IdleChurch/?code=jugendkreis'), 'jugendkreis');
  assert.equal(codeAusText('JUGENDKREIS'), 'jugendkreis');
  assert.equal(codeAusText('https://example.com/'), null);
  assert.equal(codeAusText(''), null);
  assert.equal(codeAusSuche('?code=jugendkreis&von=teilen'), 'jugendkreis');
  assert.equal(ohneCode('?code=jugendkreis&von=teilen'), '?von=teilen');
  assert.equal(ohneCode('?code=jugendkreis'), '');
});

test('einmal 100 Segen, dann schon eingelöst', () => {
  const z = neu();
  assert.deepEqual(codeEinloesen(z, 'jugendkreis', vor), { ok: true, segen: 100 });
  assert.equal(z.dauerhaft.segen, 105);
  assert.deepEqual(codeEinloesen(z, 'jugendkreis', vor), { fehler: 'schon' });
  assert.equal(z.dauerhaft.segen, 105);
});

test('nach Mitternacht abgelaufen, unbekannt bleibt unbekannt', () => {
  const z = neu();
  assert.deepEqual(codeEinloesen(z, 'jugendkreis', nach), { fehler: 'abgelaufen' });
  assert.deepEqual(codeEinloesen(z, 'gibtsnicht', vor), { fehler: 'unbekannt' });
  assert.equal(z.dauerhaft.segen, 5);
});

test('alte Spielstände ohne codes', () => {
  const d = {}; codesErgaenzen(d); assert.deepEqual(d.codes, []);
  const e = { codes: ['jugendkreis', 7, null] }; codesErgaenzen(e); assert.deepEqual(e.codes, ['jugendkreis']);
});

test('Runden (ab 1.9.1): derselbe Code am 18.12. nochmal, je Runde einmal', () => {
  const z = neu();
  assert.deepEqual(codeEinloesen(z, 'jugendkreis', vor), { ok: true, segen: 100 });
  const zwischen = Date.parse('2026-12-15T12:00:00+01:00');
  assert.deepEqual(codeEinloesen(z, 'jugendkreis', zwischen), { fehler: 'schon' });
  const freitag = Date.parse('2026-12-18T19:00:00+01:00');
  assert.deepEqual(codeEinloesen(z, 'jugendkreis', freitag), { ok: true, segen: 100 });
  assert.deepEqual(codeEinloesen(z, 'jugendkreis', freitag), { fehler: 'schon' });
  assert.deepEqual(z.dauerhaft.codes, ['jugendkreis', 'jugendkreis@2026-12-18']);
  assert.equal(z.dauerhaft.segen, 205);
  const neuling = neu();
  assert.deepEqual(codeEinloesen(neuling, 'jugendkreis', freitag), { ok: true, segen: 100 });
  assert.deepEqual(codeEinloesen(neu(), 'jugendkreis', Date.parse('2026-12-19T00:00:01+01:00')), { fehler: 'abgelaufen' });
});
