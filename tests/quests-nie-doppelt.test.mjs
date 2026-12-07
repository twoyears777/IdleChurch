// Tests für 0.55.0 (Wunsch Lukas, 07.12.2026): nie zweimal dieselbe Quest gleichzeitig – Hauptspiel und Event.
// Dazu Karren/Schlitten: ein Zeitstempel in der Zukunft (Uhr stand vor) hält sie nicht mehr fest (Feedback #12).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGELN } from '../js/inhalte/regeln.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { QUESTS } from '../js/inhalte/quests.js';
import { EVENTS } from '../js/inhalte/events/index.js';
import { laden } from '../js/logik/speicher.js';
import { questNummer, questSichern, questTruheOeffnen, questZiehen } from '../js/logik/quests.js';
import { eventMinistries, eventQuestTruheOeffnen, eventQuestsSichern, neuerEventStand, schlittenDa, schlittenRest } from '../js/logik/eventlauf.js';
import { zeitMs } from '../js/logik/events.js';
import { karrenDa, karrenEinsammeln, karrenRest } from '../js/logik/karren.js';

const speicherAttrappe = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
const verschieden = (liste) => new Set(liste.map((q) => q.art)).size === liste.length;
function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }

test('questNummer: laufende Arten kommen nie, die gerade abgeschlossene nur wenn sonst nichts frei ist', () => {
  const v = [{ art: 'a' }, { art: 'b' }, { art: 'c' }];
  assert.equal(questNummer(v, 0), 0);
  assert.equal(questNummer(v, 1, ['b']), 2);
  assert.equal(questNummer(v, 0, ['a', 'b'], 'c'), 2); // nur c ist frei → c darf sofort wiederkommen
  assert.equal(questNummer(v, 1, ['a'], 'b'), 2); // c ist frei → b wird vermieden
  assert.equal(questNummer(v, 0, ['a', 'b', 'c']), -1); // alles läuft → keine weitere Quest
  for (let start = -3; start < 9; start++) assert.equal(questNummer(v, start, ['a', 'c'], 'b'), 1);
  assert.equal(questNummer(v, NaN, ['a']), 1);
});

test('Hauptspiel: 2000 Quest-Truhen in zufälliger Reihenfolge – nie zwei gleiche Quests, nie dieselbe sofort wieder', () => {
  const z = laden(MINISTRIES, speicherAttrappe());
  const zufall = rng(7);
  questSichern(z, zufall);
  for (let n = 0; n < 2000; n++) {
    const i = Math.floor(zufall() * z.lauf.quests.length);
    const alt = z.lauf.quests[i].art;
    z.lauf.quests[i].stand = z.lauf.quests[i].ziel;
    assert.ok(questTruheOeffnen(z, i, zufall));
    assert.ok(verschieden(z.lauf.quests), `doppelt nach ${n}: ${z.lauf.quests.map((q) => q.art)}`);
    assert.notEqual(z.lauf.quests[i].art, alt);
    assert.equal(z.lauf.quests[i].stand, 0);
  }
});

test('Hauptspiel: questZiehen gibt null, wenn alle Arten laufen; questSichern räumt doppelte auf', () => {
  const z = laden(MINISTRIES, speicherAttrappe());
  assert.equal(questZiehen(z, Math.random, QUESTS.map((q) => q.art)), null);
  questSichern(z);
  z.lauf.quests[1] = { ...z.lauf.quests[0] }; // kaputter Stand: zweimal dieselbe
  questSichern(z);
  assert.equal(z.lauf.quests.length, 3);
  assert.ok(verschieden(z.lauf.quests));
});

for (const E of EVENTS) {
  const EM = eventMinistries(E, TEXTE.events?.[E.id]?.ministries || {});
  const jetzt = zeitMs(E.start) + 3600 * 1000;

  test(`Event ${E.id}: 2000 Geschenk-Truhen – nie zwei gleiche Quests (${E.quests.length} Arten)`, () => {
    const s = neuerEventStand(E, EM, jetzt);
    const zufall = rng(11);
    eventQuestsSichern(s, E, EM);
    assert.equal(s.lauf.quests.length, Math.min(3, E.quests.length));
    assert.ok(verschieden(s.lauf.quests));
    for (let n = 0; n < 2000; n++) {
      const i = Math.floor(zufall() * s.lauf.quests.length);
      const alt = s.lauf.quests[i].art;
      s.lauf.quests[i].stand = s.lauf.quests[i].ziel;
      assert.ok(eventQuestTruheOeffnen(s, E, EM, i));
      assert.ok(verschieden(s.lauf.quests), `doppelt nach ${n}: ${s.lauf.quests.map((q) => q.art)}`);
      assert.equal(s.lauf.quests[i].stand, 0);
      // gibt es mehr Arten als Quests, kommt auch nicht sofort dieselbe wieder
      if (E.quests.length > s.lauf.quests.length) assert.notEqual(s.lauf.quests[i].art, alt);
    }
  });

  test(`Event ${E.id}: doppelte Quest im Stand wird beim Sichern ersetzt`, () => {
    const s = neuerEventStand(E, EM, jetzt);
    eventQuestsSichern(s, E, EM);
    s.lauf.quests[2] = { ...s.lauf.quests[0] };
    eventQuestsSichern(s, E, EM);
    assert.ok(verschieden(s.lauf.quests));
    assert.equal(s.lauf.quests.length, Math.min(3, E.quests.length));
  });

  test(`Event ${E.id}: Schlitten mit Zeitstempel in der Zukunft kommt nach einem Abstand wieder`, () => {
    const s = neuerEventStand(E, EM, jetzt);
    s.event.schlittenZuletzt = jetzt + 5 * 24 * 3600 * 1000; // Uhr stand beim Einsammeln 5 Tage vor
    assert.equal(schlittenRest(s, E, jetzt), E.schlitten.abstandSek);
    assert.equal(schlittenDa(s, E, jetzt + E.schlitten.abstandSek * 1000), true);
  });
}

test('Karren: Zeitstempel in der Zukunft hält ihn nicht fest – er kommt nach einem Abstand wieder', () => {
  const z = laden(MINISTRIES, speicherAttrappe());
  const jetzt = Date.UTC(2026, 11, 7, 12);
  z.dauerhaft.karrenZuletzt = jetzt + 3 * 24 * 3600 * 1000; // Uhr stand beim Einsammeln 3 Tage vor
  assert.equal(karrenRest(z, jetzt), REGELN.karrenAbstandSek);
  assert.equal(karrenDa(z, jetzt + (REGELN.karrenAbstandSek - 1) * 1000), false);
  assert.equal(karrenDa(z, jetzt + REGELN.karrenAbstandSek * 1000), true);
  assert.ok(karrenEinsammeln(z, jetzt + REGELN.karrenAbstandSek * 1000) > 0);
});

test('Karren: normaler Takt bleibt – jede Stunde einer, 24 am Tag, wenn man jedes Mal einsammelt', () => {
  const z = laden(MINISTRIES, speicherAttrappe());
  let t = Date.UTC(2026, 11, 7, 0), n = 0;
  for (let min = 0; min <= 24 * 60; min += 5) { if (karrenEinsammeln(z, t + min * 60000) > 0) n++; }
  assert.equal(n, 25); // sofort beim ersten Mal + 24 weitere
});
