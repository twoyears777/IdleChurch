// Tests für 0.10.0-4: Daniel (gewöhnliche Karten nach Zeit). Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGELN } from '../js/inhalte/regeln.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { MITARBEITER, BESONDERE, charakterFuer } from '../js/inhalte/mitarbeiter/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { neuerLauf, neuDauerhaft, ergaenzen, startMitarbeiter } from '../js/logik/speicher.js';
import { sammelbareKarten, kartenGeben, gewoehnlicheKarten, zufallsKartenAusAllen, kartenSumme, selteneKarte } from '../js/logik/karten.js';
import {
  ZEIT_SEGEN_CHARAKTERE, zeitSegenWert, zeitSegenPruefen, zeitSegenRest, zeitSegenAbholen, zeitKartenAbholen,
} from '../js/logik/zeitsegen.js';
import { saeen } from './hilfen.mjs';
saeen(); // fester Seed: Tests hängen nicht vom echten Zufall ab

const FEST = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id);
const neu = () => {
  const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  startMitarbeiter(z.lauf, z.dauerhaft); // ab 0.16.0: neuer Spielstand = Mitarbeiter von Platz 1
  return z;
};
const daniel = charakterFuer('daniel');
const STUNDE = 3600 * 1000;
const t0 = 1_000_000_000_000;

test('Daniel: seltene Karte ohne Ministry, im Charakter-Bereich, nicht aus normalen Ziehungen', () => {
  assert.equal(daniel.name, 'Daniel');
  assert.equal(daniel.seltenheit, 'selten');
  assert.equal(daniel.ministry, null);
  assert.ok(BESONDERE.includes(daniel));
  assert.ok(!MITARBEITER.includes(daniel));
  assert.ok(ZEIT_SEGEN_CHARAKTERE.includes(daniel));
  assert.ok(daniel.zeitKarten); // ab 0.15.0 auch Abraham
  const z = neu();
  assert.ok(!sammelbareKarten(z).some((k) => k.id === 'daniel'));
  // kommt als seltene Karte aus Truhen
  assert.ok(['maria', 'david', 'daniel', 'lazarus', 'pfadfinder', 'jungschar', 'kirchencafe'].includes(selteneKarte(z, () => 0.99).id)); // ab 0.15.0 auch Lazarus, ab 0.16.0 seltene Ministries
});

test('Daniel: Lv. 1 = 1 Karte pro Stunde, mit jedem Level weniger Zeit oder mehr Karten', () => {
  assert.deepEqual(zeitSegenWert(daniel, 1), { karten: 1, sek: 3600 });
  assert.equal(daniel.zeitKarten.length, REGELN.mitarbeiterMaxLevel);
  for (let lv = 2; lv <= REGELN.mitarbeiterMaxLevel; lv++) {
    const v = zeitSegenWert(daniel, lv - 1), j = zeitSegenWert(daniel, lv);
    // Lv. 7 (3/60 min) bringt pro Stunde gleich viel wie Lv. 6 (2/40 min), nur mehr auf einmal (Tabelle von Lukas bestätigt)
    assert.ok(j.karten / j.sek >= v.karten / v.sek, `Lv. ${lv} bringt nicht weniger Karten pro Stunde`);
    assert.ok(j.karten > v.karten || j.sek < v.sek, `Lv. ${lv}: mehr Karten oder weniger Zeit`);
  }
});

test('Daniel: Countdown, wartet ohne zu stapeln, bringt gewöhnliche Karten', () => {
  const z = neu();
  assert.deepEqual(zeitKartenAbholen(z, daniel, t0), []);
  kartenGeben(z, [{ art: 'charakter', id: 'daniel' }]);
  assert.equal(zeitSegenPruefen(z, t0), true);
  assert.equal(zeitSegenRest(z, daniel, t0 + STUNDE / 2), 1800);
  assert.deepEqual(zeitKartenAbholen(z, daniel, t0 + STUNDE / 2), []);
  // kein Segen über den Segen-Weg
  const segen = z.dauerhaft.segen;
  assert.equal(zeitSegenAbholen(z, daniel, t0 + 5 * STUNDE), 0);
  assert.equal(z.dauerhaft.segen, segen);
  // nach 5 h: genau 1 Karte, nicht 5
  const r = zeitKartenAbholen(z, daniel, t0 + 5 * STUNDE);
  assert.equal(kartenSumme(r), 1);
  const gewoehnlich = gewoehnlicheKarten().map((k) => k.id);
  assert.ok(r.every((k) => gewoehnlich.includes(k.id)));
  assert.equal(zeitSegenRest(z, daniel, t0 + 5 * STUNDE), 3600);
  // höheres Level: mehr Karten auf einmal
  z.dauerhaft.mitarbeiter.daniel.level = 10;
  assert.equal(kartenSumme(zeitKartenAbholen(z, daniel, t0 + 6 * STUNDE)), 4);
});

test('Daniel: zufällig aus allen gewöhnlichen Karten, schaltet neue Karten frei', (t) => {
  t.mock.method(Date, 'now', () => Date.parse('2026-12-20T10:00:00+01:00')); // im Weihnachts-Event (Hirte zählt mit), unabhängig vom Datum
  const alle = gewoehnlicheKarten();
  // ab 0.16.0 gibt es auch seltene Ministries – die zählen nicht dazu
  // ab 0.18.0 auch gewöhnliche Charaktere ohne Ministry (Timotheus, Zachäus); seltene bleiben draußen
  const gew = (x) => (x.seltenheit || 'gewoehnlich') === 'gewoehnlich';
  assert.equal(alle.length, MINISTRIES.filter(gew).length + MITARBEITER.length + BESONDERE.filter(gew).length);
  assert.ok(!alle.some((k) => BESONDERE.some((b) => b.id === k.id && !gew(b))));
  const z = neu();
  const ministry = MINISTRIES.find((m) => z.dauerhaft.karten[m.id].frei !== true);
  // Ministry-Karte, die man noch nicht hat: wird freigeschaltet (Lv. 1, 0 Karten)
  let r = kartenGeben(z, [{ art: 'ministry', id: ministry.id }], { freischalten: true });
  assert.equal(r[0].neu, true);
  assert.equal(z.dauerhaft.karten[ministry.id].frei, true);
  assert.equal(z.dauerhaft.karten[ministry.id].anzahl, 0);
  r = kartenGeben(z, [{ art: 'ministry', id: ministry.id }], { freischalten: true });
  assert.ok(!r[0].neu);
  assert.equal(z.dauerhaft.karten[ministry.id].anzahl, 1);
  // Charakter-Karte, die man noch nicht hat
  const ma = MITARBEITER.find((m) => !z.dauerhaft.mitarbeiter[m.id]);
  r = kartenGeben(z, [{ art: 'charakter', id: ma.id }], { freischalten: true });
  assert.equal(r[0].neu, true);
  assert.equal(z.dauerhaft.mitarbeiter[ma.id].level, REGELN.mitarbeiterStartLevel);
  // ohne freischalten (Truhen, Prestige) bleibt alles wie bisher: nicht freigeschaltete Karten gehen ins Leere
  const zu = MINISTRIES.find((m) => z.dauerhaft.karten[m.id].frei !== true);
  if (zu) {
    assert.deepEqual(kartenGeben(z, [{ art: 'ministry', id: zu.id }]), []);
    assert.equal(z.dauerhaft.karten[zu.id].frei, false);
  }
  // jede gewöhnliche Karte kann gezogen werden
  const gesehen = new Set();
  for (let i = 0; i < alle.length; i++) gesehen.add(zufallsKartenAusAllen(neu(), 1, () => (i + 0.5) / alle.length)[0].id);
  assert.equal(gesehen.size, alle.length);
});

test('Daniel: Karten auf dem höchsten Level kommen erst, wenn alle anderen oben sind', () => {
  const z = neu();
  const [erste, ...rest] = gewoehnlicheKarten();
  kartenGeben(z, [erste], { freischalten: true });
  const e = erste.art === 'ministry' ? z.dauerhaft.karten[erste.id] : z.dauerhaft.mitarbeiter[erste.id];
  e.level = 99;
  for (let i = 0; i < 50; i++) assert.notEqual(zufallsKartenAusAllen(z, 1, () => i / 50)[0].id, erste.id);
  assert.ok(rest.length > 0);
});
