// Tests für 0.19.0 (Lukas, 29.11.2026): Quest mit Quest-Truhe über der Leiste.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGELN } from '../js/inhalte/regeln.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { QUESTS, QUEST_TRUHE } from '../js/inhalte/quests.js';
import { laden, speichern } from '../js/logik/speicher.js';
import { bauen, prestige } from '../js/logik/spiel.js';
import { kartenSumme } from '../js/logik/karten.js';
import {
  questSichern, questZiehen, questZaehlen, questPruefen, questFertig, questTruheOeffnen, questAnteil, schoeneZahl,
} from '../js/logik/quests.js';

const speicherAttrappe = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
const neu = () => { const z = laden(MINISTRIES, speicherAttrappe()); questSichern(z); return z; };

test('Es gibt immer genau eine Quest, im Wechsel in der Reihenfolge der Liste', () => {
  const z = neu();
  assert.equal(z.lauf.quest.art, QUESTS[0].art);
  const arten = [z.lauf.quest.art];
  for (let i = 1; i < QUESTS.length + 1; i++) arten.push(questZiehen(z).art);
  assert.deepEqual(arten, [...QUESTS.map((q) => q.art), QUESTS[0].art]);
});

test('Ziele: Truhen 1–3, Spenden nach dem Ertrag, mindestens 1', () => {
  const z = neu();
  z.dauerhaft.questNr = QUESTS.findIndex((q) => q.art === 'truhen');
  assert.equal(questZiehen(z, () => 0).ziel, 1);
  z.dauerhaft.questNr = QUESTS.findIndex((q) => q.art === 'truhen');
  assert.equal(questZiehen(z, () => 0.999).ziel, 3);
  z.dauerhaft.questNr = QUESTS.findIndex((q) => q.art === 'spenden');
  assert.ok(questZiehen(z).ziel >= 1);
  assert.equal(schoeneZahl(12345), 13000);
  assert.equal(schoeneZahl(0), 1);
});

test('Ereignisse zählen nur für die passende Quest und höchstens bis zum Ziel', () => {
  const z = neu(); // stufen, 25
  assert.equal(questZaehlen(z, 'truhen'), false);
  questZaehlen(z, 'stufen', 10);
  assert.equal(questAnteil(z), 10 / 25);
  questZaehlen(z, 'stufen', 100);
  assert.equal(z.lauf.quest.stand, 25);
  assert.ok(questFertig(z));
});

test('Segen und Spenden zählen nur Zuwachs, Ausgaben nicht', () => {
  const z = neu();
  z.dauerhaft.questNr = QUESTS.findIndex((q) => q.art === 'segen');
  questZiehen(z);
  z.dauerhaft.segen += 3; questPruefen(z);
  z.dauerhaft.segen -= 10; questPruefen(z); // Truhe gekauft
  z.dauerhaft.segen += 1; questPruefen(z);
  assert.equal(z.lauf.quest.stand, 4);
  z.dauerhaft.questNr = QUESTS.findIndex((q) => q.art === 'spenden');
  questZiehen(z);
  z.lauf.spenden += z.lauf.quest.ziel; questPruefen(z);
  assert.ok(questFertig(z));
});

test('Quest-Truhe: nur wenn geschafft; gibt Karten, Segen, Spenden; danach nächste Quest', () => {
  const z = neu();
  assert.equal(questTruheOeffnen(z), null);
  questZaehlen(z, 'stufen', 25);
  const segen = z.dauerhaft.segen, spenden = z.lauf.spenden;
  const r = questTruheOeffnen(z, () => 0.5);
  assert.equal(kartenSumme(r.karten), QUEST_TRUHE.karten);
  assert.ok(r.segen >= QUEST_TRUHE.segenMin && r.segen <= QUEST_TRUHE.segenMax);
  assert.equal(z.dauerhaft.segen, segen + r.segen);
  assert.ok(r.spenden > 0 && z.lauf.spenden > spenden);
  assert.equal(z.lauf.quest.art, QUESTS[1].art);
  assert.equal(z.lauf.quest.stand, 0);
});

test('Belohnung zählt nicht für die nächste Segen-Quest', () => {
  const z = neu();
  z.dauerhaft.questNr = QUESTS.findIndex((q) => q.art === 'segen') - 1;
  questZiehen(z);
  questZaehlen(z, z.lauf.quest.art, 1e9);
  questTruheOeffnen(z, () => 0.5);
  assert.equal(z.lauf.quest.art, 'segen');
  questPruefen(z);
  assert.equal(z.lauf.quest.stand, 0);
});

test('Quest-Truhe kann seltene Karten geben', () => {
  const z = neu();
  questZaehlen(z, 'stufen', 25);
  const r = questTruheOeffnen(z, () => 0.001);
  assert.ok(r.karten.length > 0);
});

test('Prestige: Quest wird neu gezogen, Fortschritt weg; Spielstand behält die Quest', () => {
  const sp = speicherAttrappe();
  const z = laden(MINISTRIES, sp); questSichern(z);
  questZaehlen(z, 'stufen', 7);
  speichern(z, Date.now(), sp);
  const z2 = laden(MINISTRIES, sp);
  assert.equal(questSichern(z2), false);
  assert.equal(z2.lauf.quest.stand, 7);
  for (const id of z2.lauf.plaetze) { z2.lauf.spenden = 1e15; bauen(z2, MINISTRIES.find((x) => x.id === id)); }
  z2.lauf.ministries[z2.lauf.plaetze[6]].stufe = REGELN.prestigeAbStufe;
  assert.ok(prestige(z2, MINISTRIES));
  assert.equal(questSichern(z2), true);
  assert.equal(z2.lauf.quest.stand, 0);
  assert.equal(z2.lauf.quest.art, QUESTS[1].art);
});

test('Kaputte Quest im Spielstand wird ersetzt', () => {
  const z = neu();
  z.lauf.quest = { art: 'quatsch', ziel: NaN };
  assert.equal(questSichern(z), true);
  assert.ok(QUESTS.some((q) => q.art === z.lauf.quest.art));
});

// ---------- 0.19.2: Filter in der Kartenübersicht ----------
import { ansichtPruefen, filterUmschalten, charakterAufFeld, neueAnsicht } from '../js/logik/sammlung.js';
import { ALLE_CHARAKTERE } from '../js/inhalte/mitarbeiter/index.js';

test('0.19.2: Filter Verbesserbar/Aktuell live schalten, werden gemerkt und geprüft', () => {
  let a = neueAnsicht();
  assert.deepEqual(a.filter, { verbesserbar: false, live: false });
  a = filterUmschalten(a, 'live');
  assert.equal(a.filter.live, true);
  assert.deepEqual(ansichtPruefen(JSON.parse(JSON.stringify(a))).filter, { verbesserbar: false, live: true });
  assert.deepEqual(ansichtPruefen({ filter: { live: 'ja' } }).filter, { verbesserbar: false, live: false });
});

test('0.19.2: Charaktere auf dem Feld', () => {
  const c = (id) => ALLE_CHARAKTERE.find((x) => x.id === id);
  const lazarus = c('lazarus'), maria = c('maria');
  const mitMinistry = ALLE_CHARAKTERE.find((x) => x.ministry);
  assert.equal(charakterAufFeld(mitMinistry, [mitMinistry.ministry]), true);
  assert.equal(charakterAufFeld(mitMinistry, []), false);
  assert.equal(charakterAufFeld(lazarus, ['lobpreis']), true);
  assert.equal(charakterAufFeld(lazarus, ['bibel']), false);
  assert.equal(charakterAufFeld(maria, []), true);
});
