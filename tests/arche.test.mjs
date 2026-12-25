// Tests 1.25.0: Kurz-Event „Arche Noah“ (arche-2026, Wunsch Lukas 25.12.2026) – Werte wie Atlantis, Termin 27.–29.12. 18 Uhr,
// Schalter aus, Texte, Bilder (3D per Skript, werkzeuge/arche/), Welt.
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

const da = (p) => existsSync(new URL(p, new URL('..', import.meta.url)));
const A = eventFuer('arche-2026');
const ids = (liste) => liste.map((e) => e.id);
const t = zeitMs;

test('1.25.0 Arche Noah: Werte und Belohnungen 1:1 wie Atlantis, 48 h, 24 h Pause, Schalter aus', () => {
  assert.equal(A.bilder, 'arche');
  const V = eventFuer('atlantis-2026');
  for (const f of ['bauenKosten', 'quests', 'questTruhe', 'schlitten', 'belohnungen', 'abzeichen', 'kalender', 'truhe', 'charaktere']) assert.deepEqual(A[f], V[f], f);
  assert.deepEqual(A.ministries.map((m) => m.bildVon), V.ministries.map((m) => m.bildVon));
  assert.equal(t(A.ende) - t(A.start), 48 * 3600e3);
  assert.equal(t(A.start) - t(V.ende), 24 * 3600e3);
  assert.equal(SCHALTER.voreinstellung[eventSchalter('arche-2026')], false);
});

test('1.25.0 Arche Noah: ohne Schalter unsichtbar, mit Schalter angekündigt und 27.12. 18 Uhr – 29.12. 18 Uhr offen', () => {
  testerSetzen(false);
  assert.ok(!ids(angekuendigteEvents(t('2026-12-26T12:00:00+01:00'))).includes('arche-2026'));
  assert.ok(!ids(laufendeEvents(t('2026-12-28T12:00:00+01:00'))).includes('arche-2026'));
  schalterSetzen({ [eventSchalter('arche-2026')]: true });
  assert.ok(ids(angekuendigteEvents(t('2026-12-26T12:00:00+01:00'))).includes('arche-2026'));
  assert.ok(!ids(laufendeEvents(t('2026-12-27T17:59:00+01:00'))).includes('arche-2026'));
  assert.ok(ids(laufendeEvents(t('2026-12-27T18:01:00+01:00'))).includes('arche-2026'));
  assert.ok(!ids(laufendeEvents(t('2026-12-29T18:01:00+01:00'))).includes('arche-2026'));
  schalterSetzen(null);
});

test('1.25.0 Arche Noah: Texte (gleiche Schlüssel wie Atlantis), Bilder, Lichter und Deko vorhanden', () => {
  const tx = TEXTE.events['arche-2026'], V = TEXTE.events['atlantis-2026'];
  assert.deepEqual(Object.keys(tx).sort(), Object.keys(V).sort());
  for (const m of A.ministries) assert.ok(tx.ministries[m.id], m.id);
  const b = EVENT_BILDER.arche;
  for (const f of [...b.dateien, 'ui/event.webp']) assert.ok(da(b.ordner + f), f);
  for (const m of A.ministries) for (const s of ['a', 'b']) assert.ok(da(`assets/events/arche/lichter/${m.bildVon}-${s}.webp`), m.bildVon);
  for (const d of EVENT_WELT.arche.deko) {
    assert.ok(da('assets/deko/' + d.bild), d.bild);
    if (d.anim) assert.ok(DEKO_GANZ.includes(d.anim.art) || ['rauch', 'flackern'].includes(d.anim.art), d.anim.art);
  }
});
