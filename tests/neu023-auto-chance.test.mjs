// Tests für 0.23.0: AUTO-Preis ans Einkommen gekoppelt, AUTO-Schwierigkeit pro Platz, Prestige-Chance steigt. Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGELN } from '../js/inhalte/regeln.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { neuerLauf, neuDauerhaft, ergaenzen } from '../js/logik/speicher.js';
import { autoSchwierigkeitZiehen, aktiveMinistries } from '../js/logik/plaetze.js';
import { autoPreis, bauen, ertragGesamtProSekunde, prestigeChanceFaktor, kannAutomatisieren, automatisieren } from '../js/logik/spiel.js';

function frisch() {
  const z = { lauf: neuerLauf(MINISTRIES, MINISTRIES.slice(0, 7).map((m) => m.id)), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  return z;
}

test('Verteilung: Platz 1 leicht, übrige 6 je 2× leicht/mittel/knifflig', () => {
  for (let i = 0; i < 20; i++) {
    const l = autoSchwierigkeitZiehen(7);
    assert.equal(l.length, 7);
    assert.equal(l[0], 'leicht');
    const rest = l.slice(1);
    for (const art of ['leicht', 'mittel', 'knifflig']) assert.equal(rest.filter((a) => a === art).length, 2);
  }
  const reihen = new Set(Array.from({ length: 30 }, () => autoSchwierigkeitZiehen(7).join()));
  assert.ok(reihen.size > 1, 'gemischt');
});

test('AUTO-Preis = Maximum aus festem Preis und Sekunden × Einkommen', () => {
  const z = frisch();
  z.lauf.autoSchwierigkeit = ['leicht', 'mittel', 'knifflig', 'leicht', 'leicht', 'leicht', 'leicht'];
  const ms = aktiveMinistries(z);
  z.lauf.spenden = 1e12;
  for (const m of ms) bauen(z, m);
  const e = ertragGesamtProSekunde(z, ms);
  assert.ok(e > 0);
  assert.equal(autoPreis(z, ms[0]), ms[0].automatisierenKosten, 'leicht = fester Preis');
  assert.equal(autoPreis(z, ms[1]), Math.max(ms[1].automatisierenKosten, REGELN.autoSekunden.mittel * e));
  assert.equal(autoPreis(z, ms[2]), Math.max(ms[2].automatisierenKosten, REGELN.autoSekunden.knifflig * e));
  // Bezahlbarkeit und Abbuchen nutzen denselben Preis
  const p = autoPreis(z, ms[2]);
  z.lauf.spenden = p - 1;
  assert.equal(kannAutomatisieren(z, ms[2]), false);
  z.lauf.spenden = p;
  assert.equal(automatisieren(z, ms[2]), true);
  assert.equal(z.lauf.spenden, 0);
});

test('alter Lauf ohne Wert = alles leicht (fester Preis)', () => {
  const z = frisch();
  delete z.lauf.autoSchwierigkeit;
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  assert.deepEqual(z.lauf.autoSchwierigkeit, z.lauf.plaetze.map(() => 'leicht'));
  const ms = aktiveMinistries(z);
  z.lauf.spenden = 1e12;
  for (const m of ms) bauen(z, m);
  for (const m of ms) assert.equal(autoPreis(z, m), m.automatisierenKosten);
});

test('Prestige-Chance-Faktor: 0 → 1, steigt, langsamer, Maximum 2', () => {
  const n = (x, y) => assert.ok(Math.abs(x - y) < 1e-3, `${x} ≠ ${y}`);
  n(prestigeChanceFaktor(0), 1);
  n(prestigeChanceFaktor(10), 1 + (1 - Math.exp(-0.5)));
  n(prestigeChanceFaktor(20), 1 + (1 - Math.exp(-1)));
  n(prestigeChanceFaktor(40), 1 + (1 - Math.exp(-2)));
  assert.ok(prestigeChanceFaktor(10) - prestigeChanceFaktor(0) > prestigeChanceFaktor(40) - prestigeChanceFaktor(30));
  assert.ok(prestigeChanceFaktor(1000) < 2.0001);
});

test('Ultra-Chance steigt mit (gleicher Faktor wie Selten und Sehr Selten)', () => {
  const f = prestigeChanceFaktor(20);
  assert.ok(REGELN.prestigeUltraSelteneChance * f > REGELN.prestigeUltraSelteneChance);
  assert.ok(REGELN.prestigeSelteneChance * f > REGELN.prestigeSelteneChance);
  assert.ok(REGELN.prestigeSehrSelteneChance * f > REGELN.prestigeSehrSelteneChance);
});
