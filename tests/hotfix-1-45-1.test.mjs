// Test für Hotfix 1.45.1 (Feedback #35): Karte auf höchstem Level mit genau einer übrigen Karte zeigte „1 Karten gesammelt“.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TEXTE } from '../js/inhalte/texte.js';

test('Höchstes Level: Einzahl bei genau einer gesammelten Karte', () => {
  const { kartenGesammelt } = TEXTE.level;
  assert.equal(kartenGesammelt(1), '1 Karte gesammelt');
  assert.equal(kartenGesammelt(0), '0 Karten gesammelt');
  assert.equal(kartenGesammelt(2), '2 Karten gesammelt');
});
