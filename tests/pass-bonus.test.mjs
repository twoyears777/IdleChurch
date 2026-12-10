// ab 0.80.0 (Wunsch Lukas 10.12.2026): Bonusstufen im Pass – 1c Segen abwechselnd 6/7, 2b halbe XP der letzten Stufe, 3a unbegrenzt
import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { PAESSE, AKTUELLER_PASS } from '../js/inhalte/pass.js';
import { xpFuerStufe, bonusXp, bonusSegen, passBonus, passBonusAbholen, passAbholbar, passErgaenzen, passSichern } from '../js/logik/pass.js';
import { schalterSetzen } from '../js/logik/schalter.js';
import { neuerLauf, neuDauerhaft } from '../js/logik/speicher.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';

const pass = PAESSE.find((p) => p.id === AKTUELLER_PASS);
const fertigXp = Array.from({ length: pass.stufen.length }, (_, i) => xpFuerStufe(pass, i + 1)).reduce((a, b) => a + b, 0);

afterEach(() => schalterSetzen(null));

function zustandMitPass(xpUeber) {
  const z = { lauf: neuerLauf(MINISTRIES, MINISTRIES.slice(0, 3).map((m) => m.id)), dauerhaft: neuDauerhaft(MINISTRIES) };
  const jetzt = Date.now();
  passSichern(z, jetzt);
  const s = z.dauerhaft.paesse[AKTUELLER_PASS];
  s.xp = fertigXp + xpUeber;
  return { z, s, jetzt };
}

test('Pass-Bonus: Werte wie mit Lukas abgesprochen', () => {
  assert.deepEqual(pass.bonus.segen, [6, 7]);
  assert.equal(bonusXp(pass), Math.round(xpFuerStufe(pass, pass.stufen.length) / 2 / 5) * 5);
  assert.deepEqual([1, 2, 3, 4].map((n) => bonusSegen(pass, n)), [6, 7, 6, 7]);
});

test('Pass-Bonus: nur mit Schalter und erst nach der letzten Stufe', () => {
  const { s } = zustandMitPass(bonusXp(pass) * 3);
  schalterSetzen(null); // Voreinstellung: aus
  assert.equal(passBonus(pass, s), null);
  schalterSetzen({ passbonus: true });
  assert.equal(passBonus(pass, s).offen, 3);
  assert.equal(passBonus(pass, { ...s, xp: fertigXp - 1 }), null);
});

test('Pass-Bonus: unbegrenzt, alle auf einmal abholen, abwechselnd 6/7 Segen', () => {
  schalterSetzen({ passbonus: true });
  const n = bonusXp(pass);
  const { z, s, jetzt } = zustandMitPass(n * 5 + 3);
  const b = passBonus(pass, s);
  assert.equal(b.offen, 5);
  assert.equal(b.segen, 6 + 7 + 6 + 7 + 6);
  assert.equal(b.xp, 3);
  const vorher = passAbholbar(z, jetzt);
  assert.ok(vorher >= 5);
  const segenVorher = z.dauerhaft.segen;
  const r = passBonusAbholen(z, jetzt);
  assert.equal(r.anzahl, 5);
  assert.ok(z.dauerhaft.segen - segenVorher >= 32);
  assert.equal(passBonus(pass, s).offen, 0);
  assert.equal(passBonus(pass, s).naechsterSegen, 7);
  assert.equal(passBonusAbholen(z, jetzt), null);
  s.xp += n * 200; // unbegrenzt
  assert.equal(passBonus(pass, s).offen, 200);
});

test('Pass-Bonus: alter Spielstand ohne bonusAbgeholt → 0, kaputte Werte bereinigt', () => {
  const { z } = zustandMitPass(0);
  z.dauerhaft.paesse[AKTUELLER_PASS].bonusAbgeholt = -4;
  passErgaenzen(z.lauf, z.dauerhaft);
  assert.equal(z.dauerhaft.paesse[AKTUELLER_PASS].bonusAbgeholt, 0);
  delete z.dauerhaft.paesse[AKTUELLER_PASS].bonusAbgeholt;
  passErgaenzen(z.lauf, z.dauerhaft);
  assert.equal(z.dauerhaft.paesse[AKTUELLER_PASS].bonusAbgeholt, 0);
});
