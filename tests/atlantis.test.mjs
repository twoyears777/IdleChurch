// Tests 1.11.0: Kurz-Event „Atlantis“ (atlantis-2026, Wunsch Lukas 19.12.2026) – Werte wie Goldrausch, Termin 24 h nach
// Goldrausch (Heiligabend 18 Uhr), Ankündigung sofort (Schalter), Texte, Bilder (Canva + werkzeuge/atlantis.py), Welt,
// Fische statt Vögel (keineVoegel).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { eventFuer } from '../js/inhalte/events/index.js';
import { zeitMs, laufendeEvents, angekuendigteEvents, testerSetzen } from '../js/logik/events.js';
import { schalterSetzen, eventSchalter } from '../js/logik/schalter.js';
import { verfuegbareArten } from '../js/logik/voegel.js';
import { SCHALTER } from '../js/inhalte/schalter.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { EVENT_WELT } from '../design/eventwelt.js';
import { EVENT_BILDER } from '../design/assets.js';
import { DEKO_GANZ } from '../design/deko.js';

const wurzel = new URL('..', import.meta.url);
const da = (p) => existsSync(new URL(p, wurzel));
const A = eventFuer('atlantis-2026');
const ids = (liste) => liste.map((e) => e.id).sort();

test('1.11.0 Atlantis: Werte und Belohnungen 1:1 wie Goldrausch, 48 h, 24 h Pause, Schalter aus', () => {
  assert.ok(A);
  assert.equal(A.bilder, 'atlantis');
  const G = eventFuer('goldrausch-2026');
  for (const f of ['bauenKosten', 'quests', 'questTruhe', 'schlitten', 'belohnungen']) assert.deepEqual(A[f], G[f], f);
  assert.equal(zeitMs(A.ende) - zeitMs(A.start), 48 * 3600e3);
  assert.equal(zeitMs(A.start) - zeitMs(G.ende), 24 * 3600e3); // wie gewohnt 24 h Pause (Lukas)
  assert.equal(SCHALTER.voreinstellung[eventSchalter('atlantis-2026')], false);
});

test('1.11.0: Ankündigung sofort (Schalter an), läuft 24.12. 18 Uhr – 26.12. 18 Uhr', () => {
  testerSetzen(false);
  schalterSetzen({ [eventSchalter('goldrausch-2026')]: true, [eventSchalter('atlantis-2026')]: true });
  const t = (s) => zeitMs(s);
  assert.ok(ids(angekuendigteEvents(t('2026-12-19T19:00:00+01:00'))).includes('atlantis-2026'));
  assert.ok(!ids(laufendeEvents(t('2026-12-24T17:00:00+01:00'))).includes('atlantis-2026'));
  assert.ok(ids(laufendeEvents(t('2026-12-25T12:00:00+01:00'))).includes('atlantis-2026'));
  assert.ok(!ids(laufendeEvents(t('2026-12-26T19:00:00+01:00'))).includes('atlantis-2026'));
  schalterSetzen(null);
  assert.ok(!ids(angekuendigteEvents(t('2026-12-19T19:00:00+01:00'))).includes('atlantis-2026'));
});

test('1.11.0: Fische statt Vögel – auf der Atlantis-Map fliegen keine Vögel, auf Goldrausch weiter die Party-Gäste', () => {
  schalterSetzen({ partyvoegel: true, dreieinigkeit: true });
  assert.deepEqual(verfuegbareArten(zeitMs('2026-12-25T12:00:00+01:00'), undefined, A, zeitMs('2026-12-25T23:00:00+01:00')), []);
  assert.ok(verfuegbareArten(zeitMs('2026-12-22T12:00:00+01:00'), undefined, eventFuer('goldrausch-2026'), null).length > 0);
  schalterSetzen(null);
});

test('1.11.0: Texte für alle 6 Ministries, Bilder, Lichter und Deko vorhanden', () => {
  const tx = TEXTE.events['atlantis-2026'];
  assert.equal(tx.titel, 'Atlantis');
  for (const m of A.ministries) assert.ok(tx.ministries[m.id], m.id);
  const b = EVENT_BILDER.atlantis;
  for (const f of b.dateien) assert.ok(da(b.ordner + f), f);
  assert.ok(da('assets/events/atlantis/ui/event.webp'));
  for (const m of A.ministries) for (const t of ['a', 'b']) assert.ok(da(`assets/events/atlantis/lichter/${m.bildVon}-${t}.webp`));
  const w = EVENT_WELT.atlantis;
  assert.ok(w.deko.length >= 25);
  for (const d of w.deko) assert.ok(da('assets/deko/' + d.bild), d.bild);
  for (const d of w.deko) if (d.anim) assert.ok(DEKO_GANZ.includes(d.anim.art), d.anim.art);
  assert.ok(DEKO_GANZ.includes('schwimmen') && DEKO_GANZ.includes('schweben'));
});
