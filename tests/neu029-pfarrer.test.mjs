// Tests für 0.29.0: Pfarrer auf der Straße. Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGELN } from '../js/inhalte/regeln.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { neuerLauf, neuDauerhaft, ergaenzen } from '../js/logik/speicher.js';
import { pfarrerFaellig, pfarrerLosgehen, pfarrerAntippen } from '../js/logik/pfarrer.js';

const FEST = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id);
const neu = () => {
  const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  return z;
};
const t0 = 1_000_000_000_000;
const S = 1000;

test('Pfarrer: Regeln 5 min Abstand, 30 min Pause nach Antippen, 5 Segen', () => {
  assert.equal(REGELN.pfarrerAbstandSek, 300);
  assert.equal(REGELN.pfarrerPauseSek, 1800); // ab 0.33.0 (Balancing, Go Lukas): 30 min statt 10 min
  assert.equal(REGELN.pfarrerSegen, 5); // ab 0.35.0 (Wunsch Lukas): 5 statt 10
});

test('Pfarrer: sofort fällig, dann alle 5 min', () => {
  const z = neu();
  assert.equal(pfarrerFaellig(z, t0), true);
  pfarrerLosgehen(z, t0);
  assert.equal(pfarrerFaellig(z, t0 + 299 * S), false);
  assert.equal(pfarrerFaellig(z, t0 + 300 * S), true);
});

test('Pfarrer: Antippen gibt einmal 5 Segen, danach 30 min Pause', () => {
  const z = neu();
  const vorher = z.dauerhaft.segen;
  assert.equal(pfarrerAntippen(z, t0), 0, 'ohne Gang kein Segen');
  pfarrerLosgehen(z, t0);
  assert.equal(pfarrerAntippen(z, t0 + 30 * S), 5);
  assert.equal(z.dauerhaft.segen, vorher + 5);
  assert.equal(pfarrerAntippen(z, t0 + 31 * S), 0, 'nur einmal pro Gang');
  assert.equal(pfarrerFaellig(z, t0 + 30 * S + 1799 * S), false);
  assert.equal(pfarrerFaellig(z, t0 + 30 * S + 1800 * S), true);
});

test('Pfarrer: alter Gang zählt nicht mehr, Uhr zurück wartet höchstens die Pause', () => {
  const z = neu();
  pfarrerLosgehen(z, t0);
  assert.equal(pfarrerAntippen(z, t0 + (REGELN.pfarrerGangMaxSek + 1) * S), 0);
  z.dauerhaft.pfarrerNaechster = t0 + 10 * 3600 * S;
  assert.equal(pfarrerFaellig(z, t0), true);
});

test('Pfarrer: alter Spielstand ohne Werte wird ergänzt', () => {
  const z = neu();
  delete z.dauerhaft.pfarrerNaechster; delete z.dauerhaft.pfarrerUnterwegs;
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  assert.equal(z.dauerhaft.pfarrerNaechster, 0);
  assert.equal(z.dauerhaft.pfarrerUnterwegs, 0);
});
