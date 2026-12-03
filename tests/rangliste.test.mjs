// Rangliste und Spitzname (ab 0.12.0). Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { neuesProfil, profilPruefen, profilLaden, profilSpeichern, spitznamePruefen, meldenNoetig } from '../js/logik/profil.js';
import { REGELN } from '../js/inhalte/regeln.js';
import { saeen } from './hilfen.mjs';
const zufall = saeen(); // fester Seed: Tests hängen nicht vom echten Zufall ab

function speicherAttrappe() {
  const daten = {};
  return { getItem: (k) => (k in daten ? daten[k] : null), setItem: (k, v) => { daten[k] = String(v); }, daten };
}

test('neues Profil hat Kennung, Geheimnis und noch keinen Namen', () => {
  const p = neuesProfil();
  assert.match(p.kennung, /^[0-9a-f-]{36}$/);
  assert.ok(p.geheim.length >= 20);
  assert.equal(p.spitzname, '');
  assert.notEqual(neuesProfil().kennung, p.kennung);
});

test('Spitzname: Leerzeichen zusammengefasst, Länge geprüft', () => {
  assert.deepEqual(spitznamePruefen('  Lu   kas '), { ok: true, name: 'Lu kas', fehler: null });
  assert.equal(spitznamePruefen('a').fehler, 'kurz');
  assert.equal(spitznamePruefen('').fehler, 'kurz');
  assert.equal(spitznamePruefen('x'.repeat(REGELN.spitznameMax + 1)).fehler, 'lang');
  assert.equal(spitznamePruefen('x'.repeat(REGELN.spitznameMax)).ok, true);
  assert.equal(spitznamePruefen('😀😀').ok, true); // Emojis zählen als ein Zeichen
});

test('kaputtes Profil wird ersetzt, gutes bleibt', () => {
  assert.equal(profilPruefen(null).spitzname, '');
  assert.equal(profilPruefen({ kennung: 'x', geheim: 'y' }).kennung.length, 36);
  const gut = { ...neuesProfil(), spitzname: 'Lukas', gemeldet: 3 };
  assert.deepEqual(profilPruefen(gut), gut);
});

test('Profil wird gemerkt', () => {
  const s = speicherAttrappe();
  const p = profilLaden(s);
  p.spitzname = 'Lukas';
  profilSpeichern(p, s);
  assert.equal(profilLaden(s).kennung, p.kennung);
  assert.equal(profilLaden(s).spitzname, 'Lukas');
});

test('Melden nur mit Spitznamen und wenn sich Prestige geändert hat', () => {
  const p = neuesProfil();
  assert.equal(meldenNoetig(p, 2), false);
  p.spitzname = 'Lukas';
  assert.equal(meldenNoetig(p, 2), true);
  p.gemeldet = 2;
  assert.equal(meldenNoetig(p, 2), false);
  assert.equal(meldenNoetig(p, 3), true);
});
