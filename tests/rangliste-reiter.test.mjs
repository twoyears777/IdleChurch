// Rangliste-Tabs Prestige | Koop (ab 0.89.1, nur mit Schalter multiplayer). Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ranglisteHtml } from '../js/ansicht/karten/rangliste.js';

const prestige = { status: 'fertig', liste: [{ platz: 1, spitzname: 'Anna', prestige: 5, ich: false }], hatName: true };

test('ohne Schalter: keine Tabs, Prestige-Liste wie bisher', () => {
  const html = ranglisteHtml({ ...prestige, koopAn: false, reiter: 'koop' });
  assert.doesNotMatch(html, /data-rangliste-reiter/);
  assert.match(html, /Anna/);
});

test('mit Schalter: Tabs, Prestige aktiv', () => {
  const html = ranglisteHtml({ ...prestige, koopAn: true, reiter: 'prestige', koop: null });
  assert.match(html, /data-rangliste-reiter="prestige"/);
  assert.match(html, /data-rangliste-reiter="koop"/);
  assert.match(html, /ar-knopf aktiv" role="tab" aria-selected="true" data-rangliste-reiter="prestige"/);
  assert.match(html, /Anna/);
});

test('Tab Koop: zeigt Bestzeiten (Team + Zeit) statt Prestige (ab 0.96.0)', () => {
  const koop = { status: 'fertig', liste: [{ platz: 1, team: ['Ben', 'Cleo'], ms: (3 * 3600 + 5 * 60 + 9) * 1000, ich: true }] };
  const html = ranglisteHtml({ ...prestige, koopAn: true, reiter: 'koop', koop });
  assert.match(html, /Ben &amp; Cleo/);
  assert.match(html, /3:05:09/);
  assert.doesNotMatch(html, /Anna/);
  assert.match(ranglisteHtml({ ...prestige, koopAn: true, reiter: 'koop', koop: { status: 'laedt', liste: [] } }), /wird geladen/);
});
