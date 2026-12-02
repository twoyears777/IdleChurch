// Tests für 0.32.0: Fähigkeits-Titel der Charaktere. Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALLE_CHARAKTERE } from '../js/inhalte/mitarbeiter/index.js';
import { TEXTE } from '../js/inhalte/texte.js';

test('jeder Charakter hat einen Fähigkeits-Titel', () => {
  for (const c of ALLE_CHARAKTERE) {
    const t = TEXTE.faehigkeiten?.[c.id];
    assert.ok(typeof t === 'string' && t.trim().length > 0, `Titel fehlt: ${c.id}`);
  }
});

test('gleiche Fähigkeit = gleicher Titel (Ministry-Charaktere)', () => {
  const ids = ['hanna', 'johann', 'jonas', 'gerda', 'mia', 'lena', 'martha', 'tim'];
  assert.equal(new Set(ids.map((i) => TEXTE.faehigkeiten[i])).size, 1);
});
