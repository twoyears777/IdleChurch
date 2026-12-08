// Tests 0.66.0 (Wunsch Lukas: Events sammeln und später „einfach nur abspielen“): Vorlage, Texte mit Zeiten, je Event
// eigene Dateien für Texte, Welt und Look.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { EVENTS, aufloesen } from '../js/inhalte/events/index.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { eventTexte, eventWerte } from '../js/ansicht/eventtexte.js';
import { EVENT_WELT } from '../design/eventwelt.js';

const wurzel = new URL('..', import.meta.url);
const da = (p) => existsSync(new URL(p, wurzel));
const strings = (w) => (typeof w === 'string' ? [w] : Array.isArray(w) ? w.flatMap(strings)
  : w && typeof w === 'object' ? Object.values(w).flatMap(strings) : []);

const RAVE_2027 = aufloesen({ id: 'rave-2027', vorlage: 'rave-2026', start: '2027-03-05T18:00:00+01:00',
  ende: '2027-03-07T18:00:00+01:00', ranglisteEnde: '2027-03-07T18:00:00+01:00', belohnungBis: '2027-03-14T00:00:00+01:00' });

test('0.66.0: Wiederholung übernimmt alles von der Vorlage, nur id und Zeiten sind neu', () => {
  const v = EVENTS.find((e) => e.id === 'rave-2026');
  assert.equal(RAVE_2027.bilder, v.bilder);
  assert.deepEqual(RAVE_2027.bauenKosten, v.bauenKosten);
  assert.deepEqual(RAVE_2027.belohnungen, v.belohnungen);
  assert.equal(RAVE_2027.texteVon, 'rave-2026');
  assert.equal(RAVE_2027.testStart, undefined, 'Test-Start der Vorlage gilt nicht');
  assert.equal(RAVE_2027.ankuendigungAb, undefined);
  assert.throws(() => aufloesen({ id: 'x', vorlage: 'gibt-es-nicht' }));
});

test('0.66.0: Texte der Wiederholung mit eigenen Zeiten (deutsche Zeit, letzter Abholtag)', () => {
  const t = eventTexte(RAVE_2027);
  assert.equal(t.titel, 'Rave Night');
  assert.match(t.info.ende, /am 07\.03\. um 18:00 Uhr/);
  assert.match(t.info.ende, /bis 13\.03\. abholen/);
  assert.match(t.bald.text, /Freitag, 05\.03\. um 18:00 Uhr/);
  assert.equal(t.bald.schild, 'Fr 18:00');
  assert.equal(t.abzeichen, 'Rave Night 2027');
  assert.equal(eventWerte(RAVE_2027).jahr, '2027');
});

test('0.66.0: bisherige Texte unverändert (Platzhalter ergeben die alten Daten)', () => {
  const w = eventTexte(EVENTS.find((e) => e.id === 'weihnachten-2026'));
  assert.ok(strings(w.info).some((s) => s.includes('Ende: 24.12. 18:00')));
  assert.match(w.info.ende, /am 25\.12\. um 18:00 Uhr.*bis 31\.12\. abholen/);
  assert.equal(w.abzeichen, 'Weihnachten 2026');
  const r = eventTexte(EVENTS.find((e) => e.id === 'rave-2026'));
  assert.match(r.info.ende, /am 08\.12\. um 18:00 Uhr.*bis 14\.12\. abholen/);
  const e = eventTexte(EVENTS.find((x) => x.id === 'eisdisco-2026'));
  assert.match(e.bald.text, /Mittwoch, 09\.12\. um 18:00 Uhr/);
  assert.match(e.info.ende, /bis 17\.12\. abholen/);
});

test('0.66.0: jedes Event hat Texte, Welt, Look und Bilder – ohne offene Platzhalter', () => {
  const html = readFileSync(new URL('index.html', wurzel), 'utf8');
  for (const ev of [...EVENTS, RAVE_2027]) {
    const t = eventTexte(ev);
    assert.ok(t, `${ev.id}: Texte fehlen`);
    for (const s of strings(t)) assert.ok(!/\{[a-zA-Z]+\}/.test(s), `${ev.id}: offener Platzhalter in „${s}“`);
    assert.ok(EVENT_WELT[ev.bilder], `${ev.id}: design/eventwelt/${ev.bilder}.js fehlt`);
    assert.ok(da(`design/eventwelt/${ev.bilder}.js`));
    assert.ok(da(`design/event-${ev.bilder}.css`), `${ev.id}: design/event-${ev.bilder}.css fehlt`);
    assert.ok(html.includes(`href="design/event-${ev.bilder}.css"`), `${ev.bilder}.css nicht in index.html verlinkt`);
    assert.ok(da(`assets/events/${ev.bilder}/`), `${ev.id}: Bilder-Ordner fehlt`);
  }
  for (const id of Object.keys(TEXTE.events)) assert.ok(da(`js/inhalte/texte/events/${id}.js`), `Texte ${id} nicht in eigener Datei`);
});
