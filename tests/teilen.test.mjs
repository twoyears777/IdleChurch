// Spiel teilen (ab 0.83.0): Link mit Kennzeichen, Zählen je Gerät nur einmal. Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  teilenStandPruefen, teilenLink, istTeilenLink, ohneKennzeichen, linkGeoeffnet, kontoErstellt, verschickt, gemeldet,
} from '../js/logik/teilen.js';
import { TEILEN } from '../js/inhalte/teilen.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { SCHALTER } from '../js/inhalte/schalter.js';

test('Link trägt das Kennzeichen und wird erkannt', () => {
  const link = teilenLink();
  assert.equal(link, 'https://twoyears777.github.io/IdleChurch/?von=teilen');
  assert.equal(istTeilenLink(new URL(link).search), true);
  assert.equal(istTeilenLink(''), false);
  assert.equal(istTeilenLink('?von=anders'), false);
  assert.equal(ohneKennzeichen('?von=teilen'), '');
  assert.equal(ohneKennzeichen('?a=1&von=teilen'), '?a=1');
});

test('geöffnet und Konto zählen je Gerät nur einmal', () => {
  let s = teilenStandPruefen(null);
  assert.deepEqual(kontoErstellt(s), s); // ohne Link kein Konto-Zähler
  assert.deepEqual(linkGeoeffnet(s, ''), s);
  s = linkGeoeffnet(s, '?von=teilen');
  assert.deepEqual(s.offen, ['geoeffnet']);
  assert.deepEqual(linkGeoeffnet(s, '?von=teilen').offen, ['geoeffnet']); // nochmal öffnen zählt nicht
  s = kontoErstellt(s);
  assert.deepEqual(kontoErstellt(s).offen, ['geoeffnet', 'konto']);
  s = gemeldet(gemeldet(s, 'geoeffnet'), 'konto');
  assert.deepEqual(s.offen, []);
  assert.equal(s.kam && s.konto, true);
});

test('verschickt zählt jedes Mal, aber nur bekannte Arten und gedeckelt', () => {
  let s = teilenStandPruefen({});
  s = verschickt(verschickt(verschickt(s, 'geteilt'), 'kopiert'), 'quatsch');
  assert.deepEqual(s.offen, ['geteilt', 'kopiert']);
  for (let i = 0; i < 50; i++) s = verschickt(s, 'geteilt');
  assert.equal(s.offen.length, TEILEN.offenMax);
  assert.deepEqual(teilenStandPruefen({ offen: ['x', 'konto'], kam: 'ja' }), { kam: false, konto: false, offen: ['konto'] });
});

test('Texte von Lukas und Schalter vorhanden', () => {
  assert.equal(TEXTE.einstellungen.teilenText, 'Guck mal, ich hab da so ein Spiel entdeckt ....');
  assert.ok(TEXTE.einstellungen.teilen && TEXTE.einstellungen.teilenKopiert && TEXTE.einstellungen.teilenGehtNicht);
  assert.equal(SCHALTER.voreinstellung.teilen, false); // erst Tester (Server-Zeile)
});
