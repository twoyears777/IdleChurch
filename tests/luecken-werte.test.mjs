// Testlücken schließen: js/logik/werte.js (nichtNegativ, alteIdsUmschreiben)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nichtNegativ, alteIdsUmschreiben } from '../js/logik/werte.js';

test('nichtNegativ: gültige Zahlen bleiben, 0 bleibt 0', () => {
  assert.equal(nichtNegativ(5), 5);
  assert.equal(nichtNegativ(0), 0);
  assert.equal(nichtNegativ(2.5), 2.5);
});

test('nichtNegativ: NaN, negativ, Text, Unendlich, null → 0', () => {
  for (const w of [NaN, -1, '5', Infinity, -Infinity, null, undefined, {}, []]) {
    assert.equal(nichtNegativ(w), 0, String(w));
  }
});

const ALT = { maennerchor: 'kirchencafe' };

test('alteIdsUmschreiben: Text-Wert und Liste werden umgeschrieben', () => {
  assert.equal(alteIdsUmschreiben('maennerchor', ALT), 'kirchencafe');
  assert.equal(alteIdsUmschreiben('andere', ALT), 'andere');
  assert.deepEqual(alteIdsUmschreiben(['maennerchor', 'x'], ALT), ['kirchencafe', 'x']);
});

test('alteIdsUmschreiben: Schlüssel und verschachtelte Werte werden umgeschrieben', () => {
  const roh = { karten: { maennerchor: { level: 3 } }, plaetze: ['maennerchor', null] };
  assert.deepEqual(alteIdsUmschreiben(roh, ALT), { karten: { kirchencafe: { level: 3 } }, plaetze: ['kirchencafe', null] });
});

test('alteIdsUmschreiben: Zahlen, null und Wahrheitswerte bleiben unverändert', () => {
  assert.equal(alteIdsUmschreiben(7, ALT), 7);
  assert.equal(alteIdsUmschreiben(null, ALT), null);
  assert.equal(alteIdsUmschreiben(true, ALT), true);
});

test('alteIdsUmschreiben: bei beiden Schlüsseln gewinnt der höhere Level', () => {
  const a = alteIdsUmschreiben({ maennerchor: { level: 5 }, kirchencafe: { level: 2 } }, ALT);
  assert.equal(a.kirchencafe.level, 5);
  const b = alteIdsUmschreiben({ kirchencafe: { level: 4 }, maennerchor: { level: 1 } }, ALT);
  assert.equal(b.kirchencafe.level, 4);
});

test('alteIdsUmschreiben: Eingabe wird nicht verändert; Prototyp-Namen gelten nicht als alte id', () => {
  const roh = { maennerchor: { level: 1 } };
  const kopie = structuredClone(roh);
  alteIdsUmschreiben(roh, ALT);
  assert.deepEqual(roh, kopie);
  assert.equal(alteIdsUmschreiben('toString', ALT), 'toString');
});
