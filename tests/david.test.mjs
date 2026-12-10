// Tests für 0.9.0-6: König David (Segen nach Zeit). Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGELN } from '../js/inhalte/regeln.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { MITARBEITER, BESONDERE, charakterFuer } from '../js/inhalte/mitarbeiter/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { neuerLauf, neuDauerhaft, ergaenzen, startMitarbeiter } from '../js/logik/speicher.js';
import { alleFaktor } from '../js/logik/spiel.js';
import { sammelbareKarten, kartenGeben } from '../js/logik/karten.js';
import { ZEIT_SEGEN_CHARAKTERE, zeitSegenWert, zeitSegenPruefen, zeitSegenRest, zeitSegenBereit, zeitSegenAbholen } from '../js/logik/zeitsegen.js';
import { saeen } from './hilfen.mjs';
saeen(); // fester Seed: Tests hängen nicht vom echten Zufall ab

const FEST = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id);
const neu = () => {
  const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  startMitarbeiter(z.lauf, z.dauerhaft); // ab 0.16.0: neuer Spielstand = Mitarbeiter von Platz 1
  return z;
};
const david = charakterFuer('david');
const STUNDE = 3600 * 1000;

test('König David: seltene Karte ohne Ministry, nur aus Truhen, wirkt nicht auf die Spenden', () => {
  assert.equal(david.name, 'König David');
  assert.equal(david.seltenheit, 'selten');
  assert.equal(david.ministry, null);
  assert.ok(BESONDERE.includes(david));
  assert.ok(!MITARBEITER.includes(david));
  assert.ok(ZEIT_SEGEN_CHARAKTERE.includes(david));
  const z = neu();
  assert.ok(!sammelbareKarten(z).some((k) => k.id === 'david'));
  z.dauerhaft.mitarbeiter.david = { level: 5, anzahl: 0 };
  assert.equal(alleFaktor(z), 1);
});

test('König David: Lv. 1 = 1 Segen alle 3 h, mit jedem Level mehr Segen pro Stunde', () => {
  assert.deepEqual(zeitSegenWert(david, 1), { segen: 1, sek: 3 * 3600 });
  assert.equal(david.zeitSegen.length, REGELN.mitarbeiterMaxLevel);
  for (let lv = 2; lv <= REGELN.mitarbeiterMaxLevel; lv++) {
    const vorher = zeitSegenWert(david, lv - 1), jetzt = zeitSegenWert(david, lv);
    assert.ok(jetzt.segen >= vorher.segen && jetzt.segen / jetzt.sek > vorher.segen / vorher.sek, `Lv. ${lv}`);
    // bis Lv. 10 nie mehr Zeit; ab Lv. 11 (0.86.0) mehr Segen auf einmal, dafür darf die Zeit etwas länger sein
    if (lv <= 10) assert.ok(jetzt.sek <= vorher.sek, `Lv. ${lv} Zeit`);
  }
});

test('König David: Countdown startet beim Freischalten, Segen wartet und stapelt sich nicht', () => {
  const z = neu();
  const t0 = 1_000_000_000_000;
  assert.equal(zeitSegenRest(z, david, t0), null);
  assert.equal(zeitSegenAbholen(z, david, t0), 0);
  const r = kartenGeben(z, [{ art: 'charakter', id: 'david' }]);
  assert.equal(r[0].neu, true);
  assert.equal(zeitSegenPruefen(z, t0), true);
  assert.equal(zeitSegenPruefen(z, t0 + 1000), false);
  assert.equal(zeitSegenRest(z, david, t0 + STUNDE), 2 * 3600);
  assert.equal(zeitSegenAbholen(z, david, t0 + STUNDE), 0);
  // nach 10 h (auch offline): genau 1 Segen, nicht 3
  const segen = z.dauerhaft.segen;
  assert.ok(zeitSegenBereit(z, david, t0 + 10 * STUNDE));
  assert.equal(zeitSegenAbholen(z, david, t0 + 10 * STUNDE), 1);
  assert.equal(z.dauerhaft.segen, segen + 1);
  // danach neuer Countdown ab dem Einsammeln
  assert.equal(zeitSegenRest(z, david, t0 + 10 * STUNDE), 3 * 3600);
  assert.equal(zeitSegenAbholen(z, david, t0 + 10 * STUNDE + 1000), 0);
});

test('König David: höheres Level verkürzt den laufenden Countdown, Uhr zurückgestellt wartet höchstens einen Countdown', () => {
  const z = neu();
  const t0 = 1_000_000_000_000;
  z.dauerhaft.mitarbeiter.david = { level: 1, anzahl: 0 };
  zeitSegenPruefen(z, t0);
  z.dauerhaft.mitarbeiter.david.level = 9; // 5 Segen alle 1 h
  assert.ok(zeitSegenBereit(z, david, t0 + STUNDE));
  assert.equal(zeitSegenAbholen(z, david, t0 + STUNDE), 5);
  assert.equal(zeitSegenRest(z, david, t0 - 5 * STUNDE), 3600);
});

test('König David: Countdown bleibt im Spielstand erhalten, kaputte Werte werden entfernt', () => {
  const z = neu();
  z.dauerhaft.zeitSegen = { david: 12345, kaputt: 'x', minus: -3 };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  assert.deepEqual(z.dauerhaft.zeitSegen, { david: 12345 });
  const alt = neu();
  delete alt.dauerhaft.zeitSegen;
  ergaenzen(alt.lauf, alt.dauerhaft, MINISTRIES);
  assert.deepEqual(alt.dauerhaft.zeitSegen, {});
});
