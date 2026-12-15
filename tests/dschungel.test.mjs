// Tests 1.5.0: Kurz-Event „Dschungel-Kirche“ (dschungel-2026, Wunsch Lukas 15.12.2026) – Werte wie Eisdisco/Dirt-Kirche,
// Termin direkt nach der Kritzel-Kirche, Texte, Bilder (Canva + werkzeuge/dschungel.py), Welt mit Deko.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { eventFuer } from '../js/inhalte/events/index.js';
import { zeitMs, laufendeEvents, angekuendigteEvents, testerSetzen } from '../js/logik/events.js';
import { schalterSetzen, eventSchalter } from '../js/logik/schalter.js';
import { SCHALTER } from '../js/inhalte/schalter.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { EVENT_WELT } from '../design/eventwelt.js';
import { EVENT_BILDER } from '../design/assets.js';
import { DEKO_GANZ } from '../design/deko.js';

const wurzel = new URL('..', import.meta.url);
const da = (p) => existsSync(new URL(p, wurzel));
const D = eventFuer('dschungel-2026');
const ids = (liste) => liste.map((e) => e.id).sort();

test('1.5.0 Dschungel-Kirche: Werte wie die anderen 48-h-Events, Belohnung wie Dirt-Kirche (Lukas)', () => {
  assert.ok(D);
  assert.equal(D.bilder, 'dschungel');
  const E = eventFuer('eisdisco-2026');
  for (const f of ['bauenKosten', 'quests', 'questTruhe', 'schlitten']) assert.deepEqual(D[f], E[f], f);
  assert.deepEqual(D.belohnungen, eventFuer('block-2026').belohnungen);
  assert.equal(zeitMs(D.ende) - zeitMs(D.start), 48 * 3600e3);
  assert.equal(SCHALTER.voreinstellung[eventSchalter('dschungel-2026')], false);
});

test('1.5.0: Termin nach der Kritzel-Kirche, Ankündigung erst nach deren Ende', () => {
  testerSetzen(false);
  schalterSetzen({ [eventSchalter('kritzel-2026')]: true, [eventSchalter('dschungel-2026')]: true });
  const t = (s) => zeitMs(s);
  assert.ok(!ids(angekuendigteEvents(t('2026-12-16T12:00:00+01:00'))).includes('dschungel-2026'));
  assert.ok(ids(angekuendigteEvents(t('2026-12-17T20:00:00+01:00'))).includes('dschungel-2026'));
  assert.ok(ids(laufendeEvents(t('2026-12-19T12:00:00+01:00'))).includes('dschungel-2026'));
  assert.ok(!ids(laufendeEvents(t('2026-12-16T12:00:00+01:00'))).includes('dschungel-2026'));
  assert.ok(!ids(laufendeEvents(t('2026-12-20T19:00:00+01:00'))).includes('dschungel-2026'));
  schalterSetzen(null);
  assert.ok(!ids(angekuendigteEvents(t('2026-12-17T20:00:00+01:00'))).includes('dschungel-2026'));
});

test('1.5.0: Texte für alle 6 Ministries, Bilder und Deko vorhanden', () => {
  const tx = TEXTE.events['dschungel-2026'];
  assert.equal(tx.titel, 'Dschungel-Kirche');
  for (const m of D.ministries) assert.ok(tx.ministries[m.id], m.id);
  const b = EVENT_BILDER.dschungel;
  for (const f of b.dateien) assert.ok(da(b.ordner + f), f);
  assert.ok(da('assets/events/dschungel/ui/event.webp'));
  for (const m of D.ministries) for (const t of ['a', 'b']) assert.ok(da(`assets/events/dschungel/lichter/${m.bildVon}-${t}.webp`));
  const w = EVENT_WELT.dschungel;
  assert.ok(w.deko.length >= 25);
  for (const d of w.deko) assert.ok(da('assets/deko/' + d.bild), d.bild);
  assert.ok(DEKO_GANZ.includes('baumeln'));
});
