// Tests: Vorlagen auf „Neuer Durchlauf“ (ab 1.4.0, Wunsch Lukas: Ministry-Charakter-Kombis speichern, mehrere, mit Namen)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { saeen } from './hilfen.mjs';
import { REGELN } from '../js/inhalte/regeln.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { ALLE_CHARAKTERE } from '../js/inhalte/mitarbeiter/index.js';
import { neuerLauf, neuDauerhaft, ergaenzen } from '../js/logik/speicher.js';
import { vorlageName, vorlagenLesen, vorlageSpeichern, vorlageUmbenennen, vorlageLoeschen, vorlageAnwenden, platzReihenfolge } from '../js/logik/vorlagen.js';

saeen();
const neuerZustand = () => {
  const z = { lauf: neuerLauf(MINISTRIES), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  return z;
};
const M = MINISTRIES.map((m) => m.id);
const C = ALLE_CHARAKTERE.map((c) => c.id);

test('1.4.0: alte Spielstände bekommen eine leere Liste, Regel 5 Vorlagen', () => {
  const z = neuerZustand();
  assert.deepEqual(z.dauerhaft.vorlagen, []);
  assert.equal(REGELN.vorlagenMax, 5);
});

test('1.4.0: Name wird geputzt, leer oder zu lang geht nicht', () => {
  assert.equal(vorlageName('  Mein   Lauf '), 'Mein Lauf');
  assert.equal(vorlageName('   '), null);
  assert.equal(vorlageName('x'.repeat(REGELN.vorlageNameMax + 1)), null);
  assert.equal(vorlageName(42), null);
});

test('1.4.0: speichern, höchstens 5, umbenennen, überschreiben, löschen', () => {
  const z = neuerZustand();
  for (let i = 0; i < REGELN.vorlagenMax; i++) assert.ok(vorlageSpeichern(z, `V${i}`, M.slice(0, 3), C.slice(0, 2)));
  assert.equal(vorlageSpeichern(z, 'zu viel', M.slice(0, 3), []), false);
  assert.equal(z.dauerhaft.vorlagen.length, REGELN.vorlagenMax);
  assert.ok(vorlageUmbenennen(z, 1, 'Speed-Run'));
  assert.equal(z.dauerhaft.vorlagen[1].name, 'Speed-Run');
  assert.equal(vorlageUmbenennen(z, 1, ''), false);
  assert.ok(vorlageSpeichern(z, undefined, M.slice(2, 5), C.slice(3, 4), 1)); // überschreiben: Name bleibt
  assert.deepEqual(z.dauerhaft.vorlagen[1], { name: 'Speed-Run', ministries: M.slice(2, 5), charaktere: C.slice(3, 4), reihenfolge: true });
  assert.ok(vorlageLoeschen(z, 0));
  assert.equal(z.dauerhaft.vorlagen.length, REGELN.vorlagenMax - 1);
  assert.equal(z.dauerhaft.vorlagen[0].name, 'Speed-Run');
  assert.equal(vorlageLoeschen(z, 9), false);
});

test('1.4.0: kaputte Werte aus dem Speicher werden aufgeräumt', () => {
  const roh = [null, { name: '' }, { name: 'ok', ministries: [M[0], M[0], 'gibtsnicht', 5], charaktere: 'x' },
    ...Array.from({ length: 8 }, (_, i) => ({ name: `n${i}`, ministries: [], charaktere: C }))];
  const l = vorlagenLesen(roh);
  assert.equal(l.length, REGELN.vorlagenMax);
  assert.deepEqual(l[0], { name: 'ok', ministries: [M[0]], charaktere: [] });
  assert.equal(l[1].charaktere.length, REGELN.charakterAuswahlAnzahl);
  assert.deepEqual(vorlagenLesen('kaputt'), []);
  assert.equal(vorlagenLesen([{ name: 'y'.repeat(30) }])[0].name.length, REGELN.vorlageNameMax); // zu lang = gekürzt
});

test('1.4.0: Laden nimmt nur Wählbares und zählt, was fehlt', () => {
  const v = { name: 'A', ministries: [M[0], M[1], M[2]], charaktere: [C[0], C[1]] };
  const r = vorlageAnwenden(v, [M[0], M[2], M[3]], 7, [C[1]]);
  assert.deepEqual(r, { ministries: [M[0], M[2]], charaktere: [C[1]], fehlen: 2 });
  assert.equal(vorlageAnwenden(v, M, 2, C).ministries.length, 2); // nicht mehr als Plätze
  assert.equal(vorlageAnwenden(undefined, M, 7, C), null);
});

test('1.4.1: Vorlage merkt die Plätze – Malus-Ausgleicher rutschen beim Laden nicht nach vorn', () => {
  const z = neuerZustand();
  const plaetze = [M[4], M[1], M[3], M[0]]; // Platz 1, 2, 3, 4 wie beim Speichern angezeigt
  assert.ok(vorlageSpeichern(z, 'Fest', plaetze, []));
  const v = vorlagenLesen(z.dauerhaft.vorlagen)[0];
  assert.deepEqual(v.ministries, plaetze);
  assert.equal(v.reihenfolge, true);
  const r = vorlageAnwenden(v, M, 7, C);
  const auto = () => [M[0], M[1], M[3], M[4]]; // was die Malus-Sortierung machen würde
  assert.deepEqual(platzReihenfolge(r.ministries, r.ministries, auto), plaetze);
  // anderes Ministry gewählt → wieder automatisch
  assert.deepEqual(platzReihenfolge(plaetze, [M[4], M[1], M[3], M[2]], auto), auto());
  assert.deepEqual(platzReihenfolge(null, plaetze, auto), auto());
  // alte Vorlagen ohne Merker bleiben ohne (sortieren automatisch wie bisher)
  assert.equal(vorlagenLesen([{ name: 'alt', ministries: plaetze, charaktere: [] }])[0].reihenfolge, undefined);
});
