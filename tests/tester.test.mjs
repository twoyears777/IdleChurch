// Tests 0.47.0: Events vorab testen mit Tester-Konto (Wunsch Lukas)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { eventFuer } from '../js/inhalte/events/index.js';
import { aktuellesEvent, eventLaeuft, eventStartMs, eventTruhe, imTopf, inTestphase, istTester, ranglisteOffen, testerSetzen, zeitMs } from '../js/logik/events.js';
import { eventGeschenkeUebernehmen, eventMinistries, eventStandPruefen, neuerEventStand } from '../js/logik/eventlauf.js';
import { testerFragen, testerGemerkt, testerMerken, testerAbfragen, freigabenGemerkt, freigabenMerken } from '../js/system/tester.js';

const basis = eventFuer('weihnachten-2026');
const ev = { ...basis, testStart: '2026-11-24T00:00:00+01:00' };
const vorher = zeitMs('2026-11-26T12:00:00+01:00'); // Testphase
const danach = zeitMs('2026-12-02T12:00:00+01:00'); // echt gestartet
const namen = Object.fromEntries(MINISTRIES.map((m) => [m.id, m.id]));

function mitTester(an, f) { testerSetzen(an); try { return f(); } finally { testerSetzen(false); } }

test('0.47.0: ohne Tester startet das Event wie bisher erst ab start', () => {
  assert.equal(istTester(), false);
  assert.equal(eventStartMs(ev), zeitMs(ev.start));
  assert.equal(eventLaeuft(ev, vorher), false);
  assert.equal(inTestphase(ev, vorher), false);
  assert.equal(aktuellesEvent(vorher, [ev]), null);
});

test('0.47.0: Tester sehen das Event ab testStart (Testphase), ohne testStart nicht', () => mitTester(true, () => {
  assert.equal(eventStartMs(ev), zeitMs(ev.testStart));
  assert.equal(eventLaeuft(ev, vorher), true);
  assert.equal(inTestphase(ev, vorher), true);
  assert.equal(aktuellesEvent(vorher, [ev])?.id, ev.id);
  assert.equal(inTestphase(ev, danach), false);
  assert.equal(eventLaeuft(basis, vorher), false); // Event ohne testStart: keine Testphase
  assert.equal(eventLaeuft(ev, zeitMs('2026-11-23T12:00:00+01:00')), false); // vor testStart
}));

test('0.47.0: in der Testphase keine Rangliste, keine Event-Truhe, keine Event-Charaktere im Topf', () => mitTester(true, () => {
  assert.equal(ranglisteOffen(ev, vorher), false);
  assert.equal(ranglisteOffen(ev, danach), true);
  assert.equal(eventTruhe(vorher), null);
  const c = { id: 'x', event: basis.id };
  assert.equal(imTopf(c, vorher), false);
}));

test('0.47.0: Test-Stand wird beim echten Start verworfen, Geschenke kommen nicht ins Spiel', () => mitTester(true, () => {
  const ministries = eventMinistries(ev, namen);
  const stand = neuerEventStand(ev, ministries, vorher);
  assert.equal(stand.event.test, true);
  stand.lauf.spenden = 5000; stand.event.gesammelt = 5000; stand.event.kalender = [1];
  stand.event.fuersSpiel = { segen: 50, karten: [] };
  assert.equal(eventGeschenkeUebernehmen({ dauerhaft: {} }, stand), null);
  const gleich = eventStandPruefen(JSON.parse(JSON.stringify(stand)), ev, ministries, vorher + 1000);
  assert.equal(gleich.lauf.spenden, 5000); // in der Testphase bleibt er
  const neu = eventStandPruefen(JSON.parse(JSON.stringify(stand)), ev, ministries, danach);
  assert.equal(neu.lauf.spenden, 0);
  assert.equal(neu.event.gesammelt, 0);
  assert.deepEqual(neu.event.kalender, []);
  assert.equal(neu.event.test, false);
  assert.deepEqual(neu.event.fuersSpiel, { segen: 0, karten: [] });
}));

test('0.47.0: normaler Stand bleibt nach dem Start erhalten', () => {
  const ministries = eventMinistries(ev, namen);
  const stand = neuerEventStand(ev, ministries, danach);
  assert.equal(stand.event.test, false);
  stand.lauf.spenden = 77;
  assert.equal(eventStandPruefen(stand, ev, ministries, danach + 1000).lauf.spenden, 77);
});

test('0.47.0: Tester-Antwort merken und vom Server fragen', async () => {
  const daten = {};
  const sp = { getItem: (k) => daten[k] ?? null, setItem: (k, v) => { daten[k] = v; }, removeItem: (k) => { delete daten[k]; } };
  assert.equal(testerGemerkt(sp), false);
  testerMerken(true, sp); assert.equal(testerGemerkt(sp), true);
  testerMerken(false, sp); assert.equal(testerGemerkt(sp), false);
  assert.equal(await testerFragen(null), false);
  assert.equal(await testerFragen('t', async () => ({ tester: true })), true);
  assert.equal(await testerFragen('t', async () => ({ tester: false })), false);
  assert.equal(await testerFragen('t', async () => ({ fehler: 'sitzung' })), null);
  assert.equal(await testerFragen('t', async () => null), null);
});

test('0.87.0: Freigaben der Spezial-Tester abfragen und merken', async () => {
  const daten = {};
  const sp = { getItem: (k) => daten[k] ?? null, setItem: (k, v) => { daten[k] = v; }, removeItem: (k) => { delete daten[k]; } };
  assert.deepEqual(freigabenGemerkt(sp), []);
  freigabenMerken(['multiplayer'], sp); assert.deepEqual(freigabenGemerkt(sp), ['multiplayer']);
  freigabenMerken([], sp); assert.equal('idlechurch_freigaben' in daten, false);
  daten.idlechurch_freigaben = '{kaputt'; assert.deepEqual(freigabenGemerkt(sp), []);
  assert.deepEqual(await testerAbfragen(null), { tester: false, freigaben: [] });
  assert.deepEqual(await testerAbfragen('t', async () => ({ tester: false, freigaben: ['multiplayer', 3] })), { tester: false, freigaben: ['multiplayer'] });
  assert.deepEqual(await testerAbfragen('t', async () => ({ tester: true })), { tester: true, freigaben: [] }); // alter Server-Stand
  assert.equal(await testerAbfragen('t', async () => ({ fehler: 'sitzung' })), null);
});
