// Login-Serie (ab 0.58.0, Wunsch Lukas „7 Tage in Folge gibts Bonus“)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { LOGIN_SERIE } from '../js/inhalte/loginserie.js';
import { TRUHEN } from '../js/inhalte/truhen.js';
import { neuerLauf, neuDauerhaft, ergaenzen } from '../js/logik/speicher.js';
import { loginSerieStand, loginSerieAbholen, loginSerieBereit, tagSchluessel } from '../js/logik/loginserie.js';
import { prestige } from '../js/logik/spiel.js';
import { saeen } from './hilfen.mjs';
const zufall = saeen();

const TAG = 24 * 3600 * 1000;
const T0 = new Date(2026, 11, 7, 10, 0).getTime(); // 07.12.2026 10:00 Gerätezeit
function neu() {
  const lauf = neuerLauf(MINISTRIES);
  const dauerhaft = neuDauerhaft(MINISTRIES);
  ergaenzen(lauf, dauerhaft, MINISTRIES);
  return { lauf, dauerhaft };
}

test('Login-Serie: 7 Tage, gültige Belohnungen, Tag 7 mit Silbertruhe + Segen', () => {
  assert.equal(LOGIN_SERIE.tage.length, 7);
  for (const liste of LOGIN_SERIE.tage) {
    assert.ok(liste.length > 0);
    for (const b of liste) {
      assert.ok(['segen', 'spenden', 'tempo', 'truhe', 'karte'].includes(b.art), b.art);
      if (b.art === 'truhe') assert.ok(TRUHEN.some((t) => t.id === b.truhe), b.truhe);
    }
  }
  assert.deepEqual(LOGIN_SERIE.tage[6].map((b) => b.art), ['truhe', 'segen']);
});

test('Login-Serie: neuer Spielstand – Tag 1 sofort bereit, Segen kommt an, dann erst morgen wieder', () => {
  const z = neu();
  assert.deepEqual(z.dauerhaft.loginSerie, { tag: 0, zuletzt: '' });
  assert.equal(loginSerieBereit(z, T0), true);
  const segen = z.dauerhaft.segen;
  const r = loginSerieAbholen(z, T0, zufall);
  assert.equal(r.tag, 0);
  assert.equal(z.dauerhaft.segen - segen, 5);
  assert.equal(loginSerieBereit(z, T0 + 3600 * 1000), false);
  assert.equal(loginSerieAbholen(z, T0 + 3600 * 1000, zufall), null);
  // kurz vor Mitternacht noch derselbe Tag, kurz danach der nächste
  assert.equal(loginSerieBereit(z, new Date(2026, 11, 7, 23, 59).getTime()), false);
  assert.equal(loginSerieBereit(z, new Date(2026, 11, 8, 0, 1).getTime()), true);
});

test('Login-Serie: 7 Tage in Folge, danach beginnt sie wieder bei Tag 1', () => {
  const z = neu();
  for (let i = 0; i < 7; i++) {
    const r = loginSerieAbholen(z, T0 + i * TAG, zufall);
    assert.equal(r.tag, i);
  }
  const st = loginSerieStand(z, T0 + 6 * TAG);
  assert.deepEqual(st, { bereit: false, heute: 6, abgeholt: 7 });
  const r = loginSerieAbholen(z, T0 + 7 * TAG, zufall);
  assert.equal(r.tag, 0);
  assert.equal(z.dauerhaft.loginSerie.tag, 1);
});

test('Login-Serie: Tag 7 gibt Silbertruhen-Karten und 25 Segen', () => {
  const z = neu();
  z.dauerhaft.loginSerie = { tag: 6, zuletzt: tagSchluessel(T0 - TAG) };
  const segen = z.dauerhaft.segen;
  const r = loginSerieAbholen(z, T0, zufall);
  assert.equal(r.tag, 6);
  assert.equal(r.truhe, 'silber');
  assert.equal(r.karten.reduce((s, k) => s + k.anzahl, 0), TRUHEN.find((t) => t.id === 'silber').karten);
  assert.equal(z.dauerhaft.segen - segen, 25);
});

test('Login-Serie: verpasster Tag = zurück auf Tag 1', () => {
  const z = neu();
  loginSerieAbholen(z, T0, zufall);
  loginSerieAbholen(z, T0 + TAG, zufall);
  loginSerieAbholen(z, T0 + 2 * TAG, zufall);
  assert.equal(z.dauerhaft.loginSerie.tag, 3);
  const st = loginSerieStand(z, T0 + 4 * TAG); // Tag 4 ausgelassen
  assert.deepEqual(st, { bereit: true, heute: 0, abgeholt: 0 });
  assert.equal(loginSerieAbholen(z, T0 + 4 * TAG, zufall).tag, 0);
});

test('Login-Serie: Uhr zurückgestellt gibt nichts, Prestige behält die Serie', () => {
  const z = neu();
  loginSerieAbholen(z, T0, zufall);
  loginSerieAbholen(z, T0 + TAG, zufall);
  assert.equal(loginSerieBereit(z, T0 - TAG), false);
  assert.equal(loginSerieAbholen(z, T0 - TAG, zufall), null);
  const lauf = prestige(z, MINISTRIES);
  if (lauf) z.lauf = lauf;
  assert.equal(z.dauerhaft.loginSerie.tag, 2);
});

test('Login-Serie: alte und kaputte Spielstände werden repariert', () => {
  const lauf = neuerLauf(MINISTRIES);
  const alt = neuDauerhaft(MINISTRIES);
  delete alt.loginSerie;
  ergaenzen(lauf, alt, MINISTRIES);
  assert.deepEqual(alt.loginSerie, { tag: 0, zuletzt: '' });
  const kaputt = neuDauerhaft(MINISTRIES);
  kaputt.loginSerie = { tag: 99, zuletzt: '2026-12-06' };
  ergaenzen(lauf, kaputt, MINISTRIES);
  assert.deepEqual(kaputt.loginSerie, { tag: 7, zuletzt: '2026-12-06' });
  const muell = neuDauerhaft(MINISTRIES);
  muell.loginSerie = { tag: 3, zuletzt: 'gestern' };
  ergaenzen(lauf, muell, MINISTRIES);
  assert.deepEqual(muell.loginSerie, { tag: 0, zuletzt: '' });
});
