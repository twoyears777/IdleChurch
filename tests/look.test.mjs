// Tests für 0.22.0: Ministry-Look (sichtbarer Fortschritt). Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGELN } from '../js/inhalte/regeln.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { ministryLookStufe, naechsterFortschritt } from '../js/logik/formeln.js';
import { ministryFortschritt, hoechstesLevel } from '../js/logik/karten.js';
import { neuerLauf, neuDauerhaft, ergaenzen } from '../js/logik/speicher.js';
import { ASSETS } from '../design/assets.js';
import { saeen } from './hilfen.mjs';
const zufall = saeen(); // fester Seed: Tests hängen nicht vom echten Zufall ab

const neu = () => {
  const z = { lauf: neuerLauf(MINISTRIES, MINISTRIES.slice(0, 3).map((m) => m.id)), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  return z;
};

test('Look-Stufe: erst ab Level 10', () => {
  assert.equal(ministryLookStufe(1), null);
  assert.equal(ministryLookStufe(9), null);
  assert.equal(ministryLookStufe(10).datei, 'gebaeude-10');
  assert.equal(ministryLookStufe(30).datei, 'gebaeude-10'); // höchste Stufe gilt weiter
});

test('Fortschritt: bis Lv. 10 „look“, Anteil wächst mit Level und Karten', () => {
  const a = naechsterFortschritt(1, 0);
  assert.deepEqual([a.ziel, a.art, a.anteil], [10, 'look', 0]);
  assert.ok(Math.abs(naechsterFortschritt(4, 0.5).anteil - 3.5 / 9) < 1e-9);
  assert.ok(naechsterFortschritt(9, 1).anteil <= 1);
  assert.ok(naechsterFortschritt(5, 0.5).anteil > naechsterFortschritt(5, 0).anteil);
});

test('Fortschritt: danach nächster Rahmen („rahmen“), ohne erreichbares Ziel „fertig“', () => {
  const r = naechsterFortschritt(10, 0.5);
  assert.deepEqual([r.ziel, r.art], [20, 'rahmen']);
  assert.ok(Math.abs(r.anteil - 0.05) < 1e-9);
  const f = naechsterFortschritt(10, 0, 10);
  assert.deepEqual([f.ziel, f.art, f.anteil], [null, 'fertig', 1]);
});

test('Ministry-Fortschritt aus dem Spielstand: Lv. 1 → „look“, Lv. 10 → „rahmen“', () => {
  const z = neu();
  const id = MINISTRIES[0].id;
  z.dauerhaft.karten[id].frei = true;
  assert.equal(ministryFortschritt(z, id).art, 'look');
  z.dauerhaft.karten[id].level = 10;
  assert.equal(ministryFortschritt(z, id).art, 'rahmen'); // nach Lv. 10 zählt der Balken bis zum nächsten Rahmen
  assert.ok(hoechstesLevel('ministry', id) >= 1);
});

test('Look-Bildpfade und Regeln: aufsteigend, Dateinamen passen', () => {
  const abs = REGELN.ministryLook.map((l) => l.ab);
  assert.deepEqual(abs, [...abs].sort((x, y) => x - y));
  assert.equal(ASSETS.ministry('bibel').gebaeudeLook('gebaeude-10'), 'assets/ministries/bibel/gebaeude-10.webp');
});
