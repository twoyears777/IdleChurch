// Tests für 0.26.0: Update-Meldung mit Neuigkeiten. Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TEXTE } from '../js/inhalte/texte.js';

test('Neuigkeiten: Stichpunkte je Version, ohne Hotfix-Zähler', () => {
  assert.equal(TEXTE.update.punkteFuer('0.26.0-3').length, 3);
  assert.deepEqual(TEXTE.update.punkteFuer('0.26.0'), TEXTE.update.neuigkeiten['0.26.0']);
});

test('Neuigkeiten: unbekannte Version → leer', () => {
  assert.deepEqual(TEXTE.update.punkteFuer('0.0.1'), []);
  assert.deepEqual(TEXTE.update.punkteFuer(null), []);
});
