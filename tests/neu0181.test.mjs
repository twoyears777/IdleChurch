// Tests für 0.18.1 (Lukas, 29.11.2026): Charaktere bekommt man nicht mehr einfach mit einem Ministry dazu –
// weder beim Bauen noch mit einer Ministry-Karte noch beim Prestige. Nur als eigene Charakter-Karte.
// Ausnahme (seit 0.16.0, Lukas): ein neuer Spielstand startet mit dem Charakter von Platz 1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGELN } from '../js/inhalte/regeln.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { mitarbeiterFuer } from '../js/inhalte/mitarbeiter/index.js';
import { laden } from '../js/logik/speicher.js';
import { kartenGeben } from '../js/logik/karten.js';
import { bauen, stufenKaufen, prestige } from '../js/logik/spiel.js';

const speicherAttrappe = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
const charaktere = (z) => Object.keys(z.dauerhaft.mitarbeiter).sort();

test('Bauen und Stufen kaufen geben keinen Charakter', () => {
  const z = laden(MINISTRIES, speicherAttrappe());
  const vorher = charaktere(z);
  for (const id of z.lauf.plaetze) {
    const m = MINISTRIES.find((x) => x.id === id);
    z.lauf.spenden = 1e15;
    bauen(z, m);
    stufenKaufen(z, m, 30, () => 0.99);
  }
  assert.deepEqual(charaktere(z), vorher);
});

test('Ministry-Karten (auch freischaltend) geben keinen Charakter', () => {
  const z = laden(MINISTRIES, speicherAttrappe());
  const vorher = charaktere(z);
  kartenGeben(z, MINISTRIES.map((m) => ({ art: 'ministry', id: m.id })), { freischalten: true });
  kartenGeben(z, MINISTRIES.map((m) => ({ art: 'ministry', id: m.id })));
  assert.deepEqual(charaktere(z), vorher);
});

test('Prestige gibt nur Charaktere, deren Karte gezogen wurde – nicht über die neuen Ministries', () => {
  for (const z0 of [0.01, 0.5, 0.99]) {
    const z = laden(MINISTRIES, speicherAttrappe());
    for (const id of z.lauf.plaetze) { z.lauf.spenden = 1e15; bauen(z, MINISTRIES.find((x) => x.id === id)); }
    z.lauf.ministries[z.lauf.plaetze[6]].stufe = REGELN.prestigeAbStufe;
    const vorher = new Set(charaktere(z));
    const r = prestige(z, MINISTRIES, () => z0);
    const gezogen = new Set(r.karten.filter((k) => k.art === 'charakter').map((k) => k.id));
    const dazu = charaktere(z).filter((id) => !vorher.has(id));
    assert.ok(dazu.every((id) => gezogen.has(id)), `zufall ${z0}: ${dazu.join(', ')}`);
  }
});

test('Nur ein neuer Spielstand startet mit genau einem Charakter (der von Platz 1)', () => {
  const z = laden(MINISTRIES, speicherAttrappe());
  assert.deepEqual(charaktere(z), [mitarbeiterFuer(z.lauf.plaetze[0]).id]);
});
