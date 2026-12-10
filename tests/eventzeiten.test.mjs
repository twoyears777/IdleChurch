// Test: Event-Zeiten aus dem Admin-Panel (ab 0.81.0)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { eventZeitenSetzen } from '../js/logik/eventzeiten.js';
import { SCHALTER } from '../js/inhalte/schalter.js';

const neu = () => [{ id: 'a', start: '2026-12-01T00:00:00+01:00', ende: '2026-12-03T00:00:00+01:00', ranglisteEnde: '2026-12-03T00:00:00+01:00',
  belohnungBis: '2026-12-10T00:00:00+01:00', testStart: '2026-11-30T00:00:00+01:00' }, { id: 'b', start: 'x', ende: 'y' }];
const server = { a: { start: '2026-12-02T17:00:00+00:00', ende: '2026-12-05T17:00:00+00:00', ranglisteEnde: '2026-12-05T17:00:00+00:00',
  belohnungBis: '2026-12-12T23:00:00+00:00', testStart: null, ankuendigungAb: '2026-12-01T10:00:00+00:00' } };

test('Schalter eventzeiten ist im Code aus (neue Funktion)', () => {
  assert.equal(SCHALTER.voreinstellung.eventzeiten, false);
});

test('Schalter an: Server-Zeiten gelten, testStart null fällt weg', () => {
  const ev = neu();
  assert.deepEqual(eventZeitenSetzen(server, true, ev), ['a']);
  assert.equal(ev[0].start, server.a.start);
  assert.equal(ev[0].ende, server.a.ende);
  assert.equal('testStart' in ev[0], false);
  assert.equal(ev[0].ankuendigungAb, server.a.ankuendigungAb);
  assert.equal(ev[1].start, 'x');
});

test('Schalter aus oder Server leer: Zeiten aus dem Code zurück', () => {
  const ev = neu();
  eventZeitenSetzen(server, true, ev);
  eventZeitenSetzen(server, false, ev);
  assert.equal(ev[0].start, '2026-12-01T00:00:00+01:00');
  assert.equal(ev[0].testStart, '2026-11-30T00:00:00+01:00');
  assert.equal('ankuendigungAb' in ev[0], false);
  eventZeitenSetzen(server, true, ev);
  eventZeitenSetzen({}, true, ev);
  assert.equal(ev[0].ende, '2026-12-03T00:00:00+01:00');
});

test('Kaputte Server-Daten werden ignoriert', () => {
  const ev = neu();
  assert.deepEqual(eventZeitenSetzen({ a: { start: 'kaputt', ende: 1 } }, true, ev), []);
  assert.deepEqual(eventZeitenSetzen([1, 2], true, ev), []);
  assert.deepEqual(eventZeitenSetzen(null, true, ev), []);
  assert.equal(ev[0].start, '2026-12-01T00:00:00+01:00');
});
