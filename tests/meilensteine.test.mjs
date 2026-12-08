// Meilenstein-Truhen beim Prestige (ab 0.67.0, Wunsch Lukas) und Entfernen der Diamanttruhe.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { REGELN } from '../js/inhalte/regeln.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { SHOP_AUSSEHEN } from '../design/aussehen.js';
import { neuerLauf, neuDauerhaft, ergaenzen, startMitarbeiter } from '../js/logik/speicher.js';
import { offeneMeilensteine, naechsterMeilenstein, meilensteinAbholen } from '../js/logik/meilensteine.js';
import { truheGeschenkt } from '../js/logik/truhen.js';
import { kartenSumme } from '../js/logik/karten.js';

const FEST = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id);
const neu = (prestige = 0) => {
  const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  startMitarbeiter(z.lauf, z.dauerhaft);
  z.dauerhaft.prestige = prestige;
  return z;
};
let s = 1;
const zufall = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };

test('Meilensteine: Silber bei 10/20/30/40, Gold bei 50', () => {
  assert.deepEqual(REGELN.meilensteinTruhen.map((m) => `${m.prestige}:${m.truhe}`), ['10:silber', '20:silber', '30:silber', '40:silber', '50:gold']);
});

test('Meilensteine: vor Prestige 10 nichts offen, nächster = 10', () => {
  const z = neu(9);
  assert.equal(offeneMeilensteine(z).length, 0);
  assert.equal(naechsterMeilenstein(z).prestige, 10);
  assert.equal(meilensteinAbholen(z, 10, zufall), null);
});

test('Meilensteine: Spielstand bei Prestige 35 holt alle verpassten (3× Silber) genau einmal ab', () => {
  const z = neu(35);
  assert.deepEqual(offeneMeilensteine(z).map((m) => m.prestige), [10, 20, 30]);
  for (const nr of [20, 10, 30]) {
    const r = meilensteinAbholen(z, nr, zufall);
    assert.equal(r.truhe, 'silber');
    assert.equal(kartenSumme(r.karten), 15);
  }
  assert.equal(meilensteinAbholen(z, 10, zufall), null, 'nicht doppelt');
  assert.deepEqual(z.dauerhaft.meilensteinTruhen, [10, 20, 30]);
  assert.equal(naechsterMeilenstein(z).prestige, 40);
});

test('Meilensteine: Goldtruhe gratis (kein Segen, keine epische Karte), ab 50 nichts mehr', () => {
  const z = neu(50);
  z.dauerhaft.meilensteinTruhen = [10, 20, 30, 40];
  const segen = z.dauerhaft.segen;
  const r = meilensteinAbholen(z, 50, zufall);
  assert.equal(r.truhe, 'gold');
  assert.equal(z.dauerhaft.segen, segen);
  assert.equal(naechsterMeilenstein(z), null);
  assert.equal(offeneMeilensteine(z).length, 0);
});

test('Geschenkte Truhen zählen nicht für die Episch-/Legendär-Garantie', () => {
  const z = neu(0);
  z.dauerhaft.epischZaehler = 9; // nächste gekaufte Silbertruhe wäre die Garantie
  z.dauerhaft.legendaerZaehler = 9;
  truheGeschenkt(z, 'silber', zufall);
  truheGeschenkt(z, 'gold', zufall);
  assert.equal(z.dauerhaft.epischZaehler, 9);
  assert.equal(z.dauerhaft.legendaerZaehler, 9);
});

test('Meilensteine: alter Spielstand ohne Feld = [], Unsinn wird bereinigt', () => {
  const z = neu(12);
  z.dauerhaft.meilensteinTruhen = [10, 10, 7, 'x', 20];
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  assert.deepEqual(z.dauerhaft.meilensteinTruhen, [10, 20]);
  delete z.dauerhaft.meilensteinTruhen;
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  assert.deepEqual(z.dauerhaft.meilensteinTruhen, []);
});

test('Diamanttruhe ist entfernt (0.67.0, Wunsch Lukas)', () => {
  assert.equal(TEXTE.shop.diamant, undefined);
  assert.equal(SHOP_AUSSEHEN.diamant, undefined);
  assert.ok(!existsSync(new URL('../assets/truhen/diamant.webp', import.meta.url)));
});
