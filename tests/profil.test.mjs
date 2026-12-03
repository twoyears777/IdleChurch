// Profil-Karte in der Rangliste (ab 0.34.0). Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { profilAufbereiten, profilZustand, PROFIL_BESTE_KARTEN } from '../js/logik/spielerprofil.js';
import { hoechstesLevel } from '../js/logik/karten.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { saeen } from './hilfen.mjs';
saeen(); // fester Seed: Tests hängen nicht vom echten Zufall ab

const antwort = (extra = {}) => ({ name: 'Petra', prestige: 4, platz: 2, stufen: 171, ministries: { bibel: 3, orgel: 2 }, charaktere: { hanna: 5, david: 5, mia: 1 }, ...extra });

test('Ungültige Antworten ergeben kein Profil', () => {
  for (const roh of [null, undefined, 'x', 7, {}, { name: '' }, { name: 5 }]) assert.equal(profilAufbereiten(roh), null);
});

test('Beste Karten: Seltenheit zuerst, bei Gleichstand das höhere Level (ab 0.36.1)', () => {
  const p = profilAufbereiten(antwort({ charaktere: { hanna: 5, david: 1, mia: 1 } }));
  assert.equal(p.beste.length, PROFIL_BESTE_KARTEN);
  assert.deepEqual(p.beste.map((k) => k.id), ['david', 'hanna', 'bibel']); // David (selten, Level 1) vor Hanna (gewöhnlich, Level 5), dann Bibel (Level 3)
  assert.deepEqual(p.beste[0], { art: 'charakter', id: 'david', level: 1 });
  assert.deepEqual(p.beste[2], { art: 'ministry', id: 'bibel', level: 3 });
});

test('Statistiken werden gezählt und begrenzt', () => {
  const p = profilAufbereiten(antwort({ prestige: -3, platz: '2', stufen: 171.9 }));
  assert.equal(p.prestige, 0);
  assert.equal(p.platz, 2);
  assert.equal(p.stufen, 171);
  assert.equal(p.charaktere, 3);
  assert.equal(p.ministries, 2);
});

test('Unbekannte Karten und kaputte Level fallen weg, zu hohe Level werden gedeckelt', () => {
  const m = MINISTRIES[0];
  const p = profilAufbereiten(antwort({ ministries: { [m.id]: 9999, gibtEsNicht: 50, __proto__: 3 }, charaktere: { hanna: 'abc', mia: 0, erfunden: 9 } }));
  assert.equal(p.charaktere, 0);
  assert.deepEqual(p.beste, [{ art: 'ministry', id: m.id, level: hoechstesLevel('ministry', m.id) }]);
});

test('Ohne Karten: leere Liste statt Fehler', () => {
  const p = profilAufbereiten({ name: ' Neu ', prestige: 0, platz: 9 });
  assert.equal(p.name, 'Neu');
  assert.deepEqual(p.beste, []);
  assert.equal(p.stufen, 0);
});

test('Zustand für die Mini-Karten enthält nur die gezeigten Karten', () => {
  const z = profilZustand(profilAufbereiten(antwort()));
  assert.deepEqual(Object.keys(z.dauerhaft.mitarbeiter), ['david', 'hanna']);
  assert.deepEqual(z.dauerhaft.karten, { bibel: { level: 3, anzahl: 0, frei: true } });
});
