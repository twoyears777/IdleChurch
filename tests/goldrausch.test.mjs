// Tests 1.10.0: Kurz-Event „Goldrausch“ (goldrausch-2026, Wunsch Lukas 19.12.2026) – Werte wie Dschungel-Kirche,
// Termin 24 h nach der Dschungel-Kirche, Ankündigung sofort (Schalter), Texte, Bilder (Canva + werkzeuge/goldrausch.py), Welt.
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
const G = eventFuer('goldrausch-2026');
const ids = (liste) => liste.map((e) => e.id).sort();

test('1.10.0 Goldrausch: Werte und Belohnungen 1:1 wie Dschungel-Kirche, 48 h, Schalter aus', () => {
  assert.ok(G);
  assert.equal(G.bilder, 'goldrausch');
  const D = eventFuer('dschungel-2026');
  for (const f of ['bauenKosten', 'quests', 'questTruhe', 'schlitten', 'belohnungen']) assert.deepEqual(G[f], D[f], f);
  assert.equal(zeitMs(G.ende) - zeitMs(G.start), 48 * 3600e3);
  assert.equal(zeitMs(G.start) - zeitMs(D.ende), 24 * 3600e3); // wie gewohnt 24 h Pause (Lukas)
  assert.equal(SCHALTER.voreinstellung[eventSchalter('goldrausch-2026')], false);
});

test('1.10.0: Ankündigung sofort (Schalter an), läuft 21.12. 18 Uhr – 23.12. 18 Uhr', () => {
  testerSetzen(false);
  schalterSetzen({ [eventSchalter('dschungel-2026')]: true, [eventSchalter('goldrausch-2026')]: true });
  const t = (s) => zeitMs(s);
  assert.ok(ids(angekuendigteEvents(t('2026-12-19T19:00:00+01:00'))).includes('goldrausch-2026'));
  assert.ok(!ids(laufendeEvents(t('2026-12-21T17:00:00+01:00'))).includes('goldrausch-2026'));
  assert.ok(ids(laufendeEvents(t('2026-12-22T12:00:00+01:00'))).includes('goldrausch-2026'));
  assert.ok(!ids(laufendeEvents(t('2026-12-23T19:00:00+01:00'))).includes('goldrausch-2026'));
  schalterSetzen(null);
  assert.ok(!ids(angekuendigteEvents(t('2026-12-19T19:00:00+01:00'))).includes('goldrausch-2026'));
});

test('1.10.0: Texte für alle 6 Ministries, Bilder, Lichter und Deko vorhanden', () => {
  const tx = TEXTE.events['goldrausch-2026'];
  assert.equal(tx.titel, 'Goldrausch');
  for (const m of G.ministries) assert.ok(tx.ministries[m.id], m.id);
  const b = EVENT_BILDER.goldrausch;
  for (const f of b.dateien) assert.ok(da(b.ordner + f), f);
  assert.ok(da('assets/events/goldrausch/ui/event.webp'));
  for (const m of G.ministries) for (const t of ['a', 'b']) assert.ok(da(`assets/events/goldrausch/lichter/${m.bildVon}-${t}.webp`));
  const w = EVENT_WELT.goldrausch;
  assert.ok(w.deko.length >= 25);
  for (const d of w.deko) assert.ok(da('assets/deko/' + d.bild), d.bild);
  assert.ok(DEKO_GANZ.includes('rollen'));
});
