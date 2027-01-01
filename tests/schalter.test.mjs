// ab 0.79.0 (Wunsch Lukas 10.12.2026): Schalter auf dem Server – Voreinstellung, Server-Stand, Wirkung auf Vögel/Events
import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { schalterSetzen, schalterAn, eventSchalter, freigabenSetzen } from '../js/logik/schalter.js';
import { SCHALTER } from '../js/inhalte/schalter.js';
import { VOEGEL } from '../js/inhalte/voegel.js';
import { EVENTS } from '../js/inhalte/events/index.js';
import { vogelFliegtGerade, verfuegbareArten } from '../js/logik/voegel.js';
import { eventLaeuft, angekuendigteEvents, zeitMs, testerSetzen } from '../js/logik/events.js';

afterEach(() => { schalterSetzen(null); testerSetzen(false); freigabenSetzen([]); });

test('Schalter: ohne Server-Stand gilt die Voreinstellung (2a), unbekannte Namen an', () => {
  schalterSetzen(null);
  for (const [name, an] of Object.entries(SCHALTER.voreinstellung)) assert.equal(schalterAn(name), an, name);
  assert.equal(schalterAn(eventSchalter('irgendwas')), SCHALTER.eventVoreinstellung);
  assert.equal(schalterAn('gibtsnicht'), true);
});

test('Schalter: Server-Stand gewinnt, nur true/false wird übernommen', () => {
  const s = schalterSetzen({ nachtvoegel: false, neuigkeiten: 'nein', partyvoegel: 0, x: null });
  assert.deepEqual(s, { nachtvoegel: false });
  assert.equal(schalterAn('nachtvoegel'), false);
  assert.equal(schalterAn('neuigkeiten'), true);
  assert.deepEqual(schalterSetzen([true]), {});
  assert.deepEqual(schalterSetzen('kaputt'), {});
});

test('Schalter: Nacht-/Dämmerungsvögel aus → fliegen nicht, Rest unverändert', () => {
  const nacht = VOEGEL.arten.find((a) => a.zeit === 'nacht');
  const daemmerung = VOEGEL.arten.find((a) => a.zeit === 'daemmerung');
  assert.equal(vogelFliegtGerade(nacht, Date.now(), 'nacht'), true);
  schalterSetzen({ nachtvoegel: false });
  assert.equal(vogelFliegtGerade(nacht, Date.now(), 'nacht'), false);
  assert.equal(vogelFliegtGerade(daemmerung, Date.now(), 'daemmerung'), true);
  schalterSetzen({ daemmerungsvoegel: false });
  assert.equal(vogelFliegtGerade(daemmerung, Date.now(), 'daemmerung'), false);
  for (const z of Object.keys(VOEGEL.zeitSchalter)) assert.ok(z in SCHALTER.voreinstellung === false && VOEGEL.zeitSchalter[z] in SCHALTER.voreinstellung, z);
});

test('Schalter: Party-Vögel aus → auf der Kurz-Event-Map keine Vögel', () => {
  const kurz = { start: '2026-01-01T00:00:00Z', ende: '2026-01-02T00:00:00Z' };
  assert.ok(verfuegbareArten(Date.now(), VOEGEL.arten, kurz).length > 0);
  schalterSetzen({ partyvoegel: false });
  assert.equal(verfuegbareArten(Date.now(), VOEGEL.arten, kurz).length, 0);
});

test('Schalter: jedes Event einzeln abschaltbar (läuft nicht, keine Ankündigung)', () => {
  for (const e of EVENTS) {
    const mitte = (zeitMs(e.start) + zeitMs(e.ende)) / 2;
    // ab 0.83.0: Event mit Voreinstellung AUS (Termin offen, z. B. Kritzel-Kirche) läuft erst, wenn der Server es anschaltet
    if (SCHALTER.voreinstellung[eventSchalter(e.id)] === false) { assert.equal(eventLaeuft(e, mitte, false), false, e.id); schalterSetzen({ [eventSchalter(e.id)]: true }); }
    assert.equal(eventLaeuft(e, mitte, false), true, e.id);
    schalterSetzen({ [eventSchalter(e.id)]: false });
    assert.equal(eventLaeuft(e, mitte, false), false, e.id);
    if (e.ankuendigungAb) assert.equal(angekuendigteEvents(zeitMs(e.ankuendigungAb) + 1, [e]).length, 0, e.id);
    schalterSetzen(null);
  }
});

test('Schalter: SQL (alle schalter-Dateien) legt für jede Voreinstellung und jedes Event eine Zeile an', () => {
  const ordner = new URL('../werkzeuge/sql/', import.meta.url);
  const sql = readdirSync(ordner).filter((f) => f.includes('schalter') || f.includes('-admin')).map((f) => readFileSync(new URL(f, ordner), 'utf8')).join('\n');
  for (const name of Object.keys(SCHALTER.voreinstellung)) assert.ok(sql.includes(`('${name}'`), name);
  for (const e of EVENTS) assert.ok(sql.includes(`('${eventSchalter(e.id)}'`), e.id);
});

test('Schalter: Stufe „tester“ → nur für Tester-Konten an (Lukas)', () => {
  assert.deepEqual(schalterSetzen({ nachtvoegel: 'tester', neuigkeiten: 'TESTER' }), { nachtvoegel: 'tester' });
  testerSetzen(false);
  assert.equal(schalterAn('nachtvoegel'), false);
  testerSetzen(true);
  assert.equal(schalterAn('nachtvoegel'), true);
  const e = EVENTS[0];
  schalterSetzen({ [eventSchalter(e.id)]: 'tester' });
  const mitte = (zeitMs(e.start) + zeitMs(e.ende)) / 2;
  assert.equal(eventLaeuft(e, mitte, false), true);
  testerSetzen(false);
  assert.equal(eventLaeuft(e, mitte, false), false);
});

test('Schalter: Abruf jede Minute (Lukas)', () => assert.equal(SCHALTER.neuHolenMin, 1));

test('0.87.0: Spezial-Tester – Freigabe wirkt nur bei Stufe tester und nur für den freigegebenen Schalter', () => {
  schalterSetzen({ multiplayer: 'tester', profilkarte: 'tester', nachtvoegel: false, neuigkeiten: true });
  assert.equal(schalterAn('multiplayer'), false);
  assert.deepEqual(freigabenSetzen(['multiplayer', 'nachtvoegel', 7, '', 'x'.repeat(81)]), ['multiplayer', 'nachtvoegel']);
  assert.equal(schalterAn('multiplayer'), true);
  assert.equal(schalterAn('profilkarte'), false); // nicht freigegeben
  assert.equal(schalterAn('nachtvoegel'), false); // aus bleibt aus
  assert.equal(schalterAn('neuigkeiten'), true);
  testerSetzen(true); // Lukas 2b: normale Tester sehen alles auf „Nur Tester“
  assert.equal(schalterAn('profilkarte'), true);
  testerSetzen(false);
  freigabenSetzen(null);
  assert.equal(schalterAn('multiplayer'), false);
  assert.deepEqual(freigabenSetzen('kaputt'), []);
});
