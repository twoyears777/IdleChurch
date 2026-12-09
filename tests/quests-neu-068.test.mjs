// Tests für 0.68.0 (Wunsch Lukas 09.12.2026): vier neue Quest-Arten (Pfarrer, Vögel, Tempo, Kollekten-Korb).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { QUESTS } from '../js/inhalte/quests.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { QUEST_SYMBOLE } from '../design/aussehen.js';
import { laden } from '../js/logik/speicher.js';
import { questSichern, questZaehlen, questFertig } from '../js/logik/quests.js';

const speicherAttrappe = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };

test('jede Quest-Art hat Titel und Symbol', () => {
  for (const q of QUESTS) {
    assert.ok(TEXTE.quests.titel[q.art], `Titel fehlt: ${q.art}`);
    assert.ok(QUEST_SYMBOLE[q.art], `Symbol fehlt: ${q.art}`);
  }
});

test('neue Arten mit Zielen laut Plan', () => {
  const ziel = Object.fromEntries(QUESTS.map((q) => [q.art, q.ziel]));
  assert.deepEqual([ziel.pfarrer, ziel.voegel, ziel.tempo, ziel.kollekte], [2, 3, 2, 1]);
});

for (const [art, ziel] of [['pfarrer', 2], ['voegel', 3], ['tempo', 2], ['kollekte', 1]]) {
  test(`Quest ${art} wird durch Zählen fertig`, () => {
    const z = laden(MINISTRIES, speicherAttrappe());
    z.dauerhaft.questNr = QUESTS.findIndex((q) => q.art === art);
    questSichern(z);
    const i = z.lauf.quests.findIndex((q) => q.art === art);
    assert.ok(i >= 0);
    for (let n = 0; n < ziel - 1; n++) questZaehlen(z, art);
    assert.equal(questFertig(z, i), false);
    questZaehlen(z, art);
    assert.equal(questFertig(z, i), true);
  });
}
