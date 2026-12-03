// Tests 0.35.2 (Hotfix aus der Aufräum-Analyse): Event-Stand bei falscher Uhr behalten, Belohnung bis 31.12.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGELN } from '../js/inhalte/regeln.js';
import { eventFuer } from '../js/inhalte/events/index.js';
import { eventStandLoeschbar, belohnungZeit, eventLaeuft, zeitMs } from '../js/logik/events.js';

const E = eventFuer('weihnachten-2026');
const T = REGELN.eventStandBehaltenTage;

test('0.35.2 B3: Event-Stand wird vor dem Start nie gelöscht (Uhr zurückgestellt)', () => {
  assert.equal(eventStandLoeschbar(E, zeitMs('2026-11-30T12:00:00+01:00'), T), false);
  assert.equal(eventStandLoeschbar(E, zeitMs('2020-01-01T00:00:00+01:00'), T), false);
  assert.equal(eventStandLoeschbar(E, 0, T), false);
});

test('0.35.2 B3: kurz nach dem Ende (Uhr vorgestellt, z. B. 26.12.) bleibt der Stand', () => {
  assert.equal(eventLaeuft(E, zeitMs('2026-12-26T12:00:00+01:00')), false);
  assert.equal(eventStandLoeschbar(E, zeitMs('2026-12-26T12:00:00+01:00'), T), false);
  assert.equal(eventStandLoeschbar(E, zeitMs('2026-12-31T23:00:00+01:00'), T), false);
});

test('0.35.2 B3: erst behaltenTage nach dem Ende darf gelöscht werden', () => {
  assert.equal(T, 7);
  const ende = zeitMs(E.ende);
  assert.equal(eventStandLoeschbar(E, ende + T * 86400000 - 1, T), false);
  assert.equal(eventStandLoeschbar(E, ende + T * 86400000, T), true);
  assert.equal(eventStandLoeschbar(E, zeitMs('2027-03-01T00:00:00+01:00'), T), true);
});

test('0.35.2 B3: kaputte Eingaben löschen nichts', () => {
  assert.equal(eventStandLoeschbar(null, Date.now(), T), false);
  assert.equal(eventStandLoeschbar({ ende: 'kaputt' }, Date.now(), T), false);
  assert.equal(eventStandLoeschbar({ ende: '2026-12-25T18:00:00+01:00' }, zeitMs('2027-03-01T00:00:00+01:00'), -5), true); // negative Tage = 0
});

test('0.35.2: Event-Belohnung bis 31.12., nicht vor der Auswertung, ohne belohnungBis wie früher bis ende', () => {
  assert.equal(belohnungZeit(E, zeitMs('2026-12-24T17:59:00+01:00')), false);
  assert.equal(belohnungZeit(E, zeitMs('2026-12-27T10:00:00+01:00')), true);
  assert.equal(belohnungZeit(E, zeitMs('2027-01-01T00:00:00+01:00')), false);
  const alt = { ...E, belohnungBis: undefined };
  assert.equal(belohnungZeit(alt, zeitMs('2026-12-25T17:59:00+01:00')), true);
  assert.equal(belohnungZeit(alt, zeitMs('2026-12-25T18:00:00+01:00')), false);
});

test('0.35.2: Event-Stand bleibt mindestens so lange wie die Belohnung abholbar ist', () => {
  assert.ok(zeitMs(E.ende) + T * 86400000 >= zeitMs(E.belohnungBis));
});
