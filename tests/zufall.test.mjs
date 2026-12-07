// Tests für 0.58.2: Fester Zufall pro Spielstand („Truhen-Trick“ verhindern)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spielZufall } from '../js/logik/zufall.js';

const stand = () => ({ dauerhaft: { prestige: 3, mitarbeiter: { mose: { level: 2, anzahl: 1 } } } });
const ziehen = (z, n = 5) => { const f = spielZufall(z); return Array.from({ length: n }, () => f()); };

test('gleicher Spielstand → gleiche Zufallszahlen (auch nach Zurückholen einer Kopie)', () => {
  const a = stand();
  const kopie = structuredClone(a);
  const erst = ziehen(a);
  assert.deepEqual(ziehen(kopie), erst);
  assert.ok(erst.every((x) => x >= 0 && x < 1));
});

test('Saat wird gespeichert, Zähler läuft weiter → nächste Aktion würfelt anders', () => {
  const a = stand();
  const eins = ziehen(a);
  assert.ok(Number.isInteger(a.dauerhaft.zufallSaat));
  assert.equal(a.dauerhaft.zufallZaehler, 1);
  assert.notDeepEqual(ziehen(a), eins);
  assert.equal(a.dauerhaft.zufallZaehler, 2);
});

test('gespeicherte Saat bleibt, auch wenn sich der Stand ändert', () => {
  const a = stand();
  ziehen(a);
  const saat = a.dauerhaft.zufallSaat;
  a.dauerhaft.prestige = 9;
  ziehen(a);
  assert.equal(a.dauerhaft.zufallSaat, saat);
});
