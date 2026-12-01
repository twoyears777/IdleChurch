// Tests für 0.15.0: Bibel-Karren, Abraham (Sehr Selten), Silbertruhe, Lazarus. Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGELN } from '../js/inhalte/regeln.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { BESONDERE, charakterFuer } from '../js/inhalte/mitarbeiter/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { TRUHEN } from '../js/inhalte/truhen.js';
import { neuerLauf, neuDauerhaft, ergaenzen, startMitarbeiter } from '../js/logik/speicher.js';
import { selteneKarte, truhenKarten, selteneKartenAusAllen, sammelbareKarten } from '../js/logik/karten.js';
import { zeitSegenWert, zeitKartenAbholen, ZEIT_KARTEN_CHARAKTERE } from '../js/logik/zeitsegen.js';
import { karrenRest, karrenDa, karrenEinsammeln } from '../js/logik/karren.js';
import { gesamtFaktor, ministryBonusFaktor } from '../js/logik/spiel.js';

const FEST = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id);
const neu = () => {
  const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  startMitarbeiter(z.lauf, z.dauerhaft); // ab 0.16.0: neuer Spielstand = Mitarbeiter von Platz 1
  return z;
};
const STUNDE = 3600 * 1000;
const t0 = 1_000_000_000_000;
const abraham = charakterFuer('abraham');
const lazarus = charakterFuer('lazarus');

test('Bibel-Karren: beim ersten Mal sofort da, 5 Segen, dann 1 h unsichtbarer Countdown', () => {
  const z = neu();
  assert.equal(REGELN.karrenAbstandSek, 3600);
  assert.equal(REGELN.karrenSegen, 5);
  assert.ok(karrenDa(z, t0));
  const segen = z.dauerhaft.segen;
  assert.equal(karrenEinsammeln(z, t0, () => 0.25), 5);
  assert.equal(z.dauerhaft.segen, segen + 5);
  assert.equal(z.dauerhaft.karrenOrt, 0.25);
  assert.ok(!karrenDa(z, t0 + STUNDE - 1000));
  assert.equal(karrenEinsammeln(z, t0 + 1000), 0);
  assert.ok(karrenDa(z, t0 + STUNDE));
  // wartet, bis er eingesammelt wird (stapelt sich nicht)
  assert.equal(karrenEinsammeln(z, t0 + 5 * STUNDE), 5);
  // Uhr zurückgestellt: höchstens ein Abstand
  assert.ok(karrenRest(z, t0) <= REGELN.karrenAbstandSek);
});

test('Bibel-Karren: alte Spielstände bekommen Werte, Ort bleibt im Bereich 0–1', () => {
  const z = neu();
  delete z.dauerhaft.karrenZuletzt; z.dauerhaft.karrenOrt = 7;
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  assert.equal(z.dauerhaft.karrenZuletzt, 0);
  assert.equal(z.dauerhaft.karrenOrt, 0.5);
});

test('Abraham: Sehr Selten, bringt seltene Karten nach Zeit (Lv. 1: 1 alle 12 h)', () => {
  assert.ok(REGELN.seltenheiten.includes('sehrSelten'));
  assert.equal(abraham.seltenheit, 'sehrSelten');
  assert.ok(BESONDERE.includes(abraham));
  assert.ok(ZEIT_KARTEN_CHARAKTERE.includes(abraham));
  assert.deepEqual(zeitSegenWert(abraham, 1), { karten: 1, sek: 12 * 3600 });
  assert.deepEqual(zeitSegenWert(abraham, 10), { karten: 2, sek: 8 * 3600 });
  for (let lv = 2; lv <= 10; lv++) {
    const a = zeitSegenWert(abraham, lv - 1), b = zeitSegenWert(abraham, lv);
    assert.ok(b.karten / b.sek > a.karten / a.sek, `Lv. ${lv} bringt mehr`);
  }
  const z = neu();
  z.dauerhaft.mitarbeiter.abraham = { level: 1, anzahl: 0 };
  z.dauerhaft.zeitSegen.abraham = t0;
  assert.deepEqual(zeitKartenAbholen(z, abraham, t0 + 11 * STUNDE), []);
  const k = zeitKartenAbholen(z, abraham, t0 + 12 * STUNDE, () => 0);
  assert.equal(k.length, 1);
  const c = charakterFuer(k[0].id);
  assert.equal(c.seltenheit, 'selten');
  assert.ok(z.dauerhaft.mitarbeiter[c.id], 'neue seltene Karte wird freigeschaltet');
  // nie Abraham selbst
  for (let i = 0; i < 20; i++) assert.ok(selteneKartenAusAllen(z, 1, () => i / 20)[0].id !== 'abraham');
});

test('Seltene Ziehungen trennen Selten und Sehr Selten; Abraham nicht aus Eisentruhe', () => {
  const z = neu();
  for (let i = 0; i < 20; i++) assert.notEqual(selteneKarte(z, () => i / 20)?.id, 'abraham');
  assert.equal(selteneKarte(z, () => 0, 'sehrSelten').id, 'abraham');
  assert.ok(!sammelbareKarten(z).some((k) => k.id === 'abraham' || k.id === 'lazarus'));
  const eisen = TRUHEN.find((t) => t.id === 'eisen');
  const karten = truhenKarten(z, 200, eisen.selteneChance, Math.random, eisen.sehrSelteneChance || 0);
  assert.ok(!karten.some((k) => k.id === 'abraham'));
});

// ab 0.20.0 heißt die Truhe mit diesem Inhalt Bronzetruhe (Entscheidung Lukas), die neue Silbertruhe testet neu020.test.mjs
test('Bronzetruhe (bisherige Silbertruhe): teurer als Eisentruhe, Selten-Chance höher, Chance auf Sehr Selten', () => {
  const eisen = TRUHEN.find((t) => t.id === 'eisen');
  const silber = TRUHEN.find((t) => t.id === 'bronze');
  assert.ok(silber);
  assert.equal(silber.preisSegen, 80);
  assert.equal(silber.karten, 12);
  assert.ok(silber.selteneChance > eisen.selteneChance);
  assert.equal(silber.sehrSelteneChance, 0.03);
  const z = neu();
  // Würfel 0,01 → sehr selten, 0,10 → selten
  assert.equal(truhenKarten(z, 1, silber.selteneChance, () => 0.01, silber.sehrSelteneChance)[0].id, 'abraham');
  const s = truhenKarten(z, 1, silber.selteneChance, (() => { let n = 0; return () => (n++ === 0 ? 0.1 : 0); })(), silber.sehrSelteneChance)[0];
  assert.equal(charakterFuer(s.id).seltenheit, 'selten');
});

test('Lazarus: selten, steht beim Lobpreisgottesdienst, ×1,3 nur auf dieses Ministry', () => {
  assert.equal(lazarus.seltenheit, 'selten');
  assert.equal(lazarus.stehtBei, 'lobpreis');
  const z = neu();
  const lobpreis = MINISTRIES.find((m) => m.id === 'lobpreis');
  const anderes = MINISTRIES.find((m) => m.id !== 'lobpreis');
  const vorherL = gesamtFaktor(z, lobpreis, 10), vorherA = gesamtFaktor(z, anderes, 10);
  z.dauerhaft.mitarbeiter.lazarus = { level: 1, anzahl: 0 };
  assert.equal(ministryBonusFaktor(z, 'lobpreis'), 1.3);
  assert.equal(ministryBonusFaktor(z, anderes.id), 1);
  assert.ok(Math.abs(gesamtFaktor(z, lobpreis, 10) / vorherL - 1.3) < 1e-9);
  assert.equal(gesamtFaktor(z, anderes, 10), vorherA);
  z.dauerhaft.mitarbeiter.lazarus.level = 3;
  assert.equal(ministryBonusFaktor(z, 'lobpreis'), 1.5);
});
