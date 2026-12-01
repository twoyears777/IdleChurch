// Prestige-Zeiten fürs Balancing (ab 0.23.0). Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { neueZeiten, zeitenPruefen, zeitenStarten, zeitAktiv, zeitenAbschliessen, meldeName } from '../js/logik/zeiten.js';
import { neuDauerhaft, neuerLauf, ergaenzen } from '../js/logik/speicher.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';

const dauer = (zeiten, prestige = 1) => ({ prestige, zeiten });

test('Echtzeit und aktive Zeit in Stunden, danach neu gestartet', () => {
  const d = dauer(neueZeiten(true), 2);
  zeitenStarten(d, 1000);
  for (let i = 0; i < 3600; i++) zeitAktiv(d, 1);
  const z = zeitenAbschliessen(d, 1000 + 7200 * 1000);
  assert.deepEqual(z, { nummer: 2, echtzeitH: 2, aktivH: 1 });
  assert.deepEqual(d.zeiten, { start: 1000 + 7200 * 1000, aktiv: 0, voll: true });
});

test('Startzeit wird nur gesetzt, wenn sie fehlt', () => {
  const d = dauer(neueZeiten(true));
  zeitenStarten(d, 500); zeitenStarten(d, 900);
  assert.equal(d.zeiten.start, 500);
});

test('unvollständige erste Messung (alter Spielstand) wird nicht gemeldet, die nächste schon', () => {
  const d = dauer(zeitenPruefen(undefined));
  zeitenStarten(d, 0 + 1);
  assert.equal(zeitenAbschliessen(d, 10000), null);
  assert.equal(d.zeiten.voll, true);
  assert.ok(zeitenAbschliessen(d, 20000));
});

test('alter Spielstand ohne Feld lädt, neuer Spielstand hat volle Messung', () => {
  const alt = neuDauerhaft(MINISTRIES); delete alt.zeiten;
  ergaenzen(neuerLauf(MINISTRIES), alt, MINISTRIES);
  assert.deepEqual(alt.zeiten, { start: 0, aktiv: 0, voll: false });
  assert.equal(neuDauerhaft(MINISTRIES).zeiten.voll, true);
  assert.deepEqual(zeitenPruefen({ start: 'x', aktiv: -3, voll: 1 }), { start: 0, aktiv: 0, voll: false });
});

test('Name: Spitzname oder anonym #xxxx aus der Kennung', () => {
  assert.equal(meldeName('Lukas', 'abcd1234-0000'), 'Lukas');
  assert.equal(meldeName('  ', 'abcd1234-0000-4000-a000-000000000000'), 'anonym #abcd');
});
