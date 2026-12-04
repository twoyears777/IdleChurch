// Tests für 0.19.0 (Lukas, 29.11.2026): Quest mit Quest-Truhe über der Leiste.
import { questKartenPlus } from '../js/logik/pruefungen.js'; // ab 0.35.0
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGELN } from '../js/inhalte/regeln.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { QUESTS, QUEST_TRUHE, QUESTS_GLEICHZEITIG } from '../js/inhalte/quests.js';
import { laden, speichern } from '../js/logik/speicher.js';
import { bauen, prestige } from '../js/logik/spiel.js';
import { kartenSumme } from '../js/logik/karten.js';
import {
  questSichern, questZiehen, questZaehlen, questPruefen, questFertig, questTruheOeffnen, questAnteil, schoeneZahl,
} from '../js/logik/quests.js';

const speicherAttrappe = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
const neu = () => { const z = laden(MINISTRIES, speicherAttrappe()); questSichern(z); return z; };

test('0.19.3: immer drei Quests, verschiedene Arten, im Wechsel', () => {
  const z = neu();
  assert.equal(z.lauf.quests.length, QUESTS_GLEICHZEITIG);
  assert.deepEqual(z.lauf.quests.map((q) => q.art), QUESTS.slice(0, 3).map((q) => q.art));
  assert.equal(new Set(z.lauf.quests.map((q) => q.art)).size, 3);
});

test('Ziele: Truhen 2–4, Spenden nach dem Ertrag, mindestens 1', () => {
  const z = neu();
  z.dauerhaft.questNr = QUESTS.findIndex((q) => q.art === 'truhen');
  assert.equal(questZiehen(z, () => 0).ziel, 2);
  z.dauerhaft.questNr = QUESTS.findIndex((q) => q.art === 'truhen');
  assert.equal(questZiehen(z, () => 0.999).ziel, 4);
  z.dauerhaft.questNr = QUESTS.findIndex((q) => q.art === 'spenden');
  assert.ok(questZiehen(z).ziel >= 1);
  assert.equal(schoeneZahl(12345), 13000);
  assert.equal(schoeneZahl(0), 1);
});

test('Ziehen überspringt Arten, die schon laufen', () => {
  const z = neu();
  z.dauerhaft.questNr = 0;
  assert.equal(questZiehen(z, zufall, [QUESTS[0].art, QUESTS[1].art]).art, QUESTS[2].art);
});

test('Ereignisse zählen nur für die passende Quest und höchstens bis zum Ziel', () => {
  const z = neu(); // stufen 50 auf Platz 0
  assert.equal(questZaehlen(z, 'karren'), false);
  questZaehlen(z, 'stufen', 10);
  assert.equal(questAnteil(z, 0), 10 / 50);
  questZaehlen(z, 'stufen', 1000);
  assert.equal(z.lauf.quests[0].stand, 50);
  assert.ok(questFertig(z, 0));
  assert.ok(!questFertig(z, 1));
});

test('Segen und Spenden zählen nur Zuwachs, Ausgaben nicht', () => {
  const z = neu();
  z.dauerhaft.questNr = QUESTS.findIndex((q) => q.art === 'segen');
  z.lauf.quests[0] = questZiehen(z);
  z.dauerhaft.segen += 3; questPruefen(z);
  z.dauerhaft.segen -= 10; questPruefen(z); // Truhe gekauft
  z.dauerhaft.segen += 1; questPruefen(z);
  assert.equal(z.lauf.quests[0].stand, 4);
  z.dauerhaft.questNr = QUESTS.findIndex((q) => q.art === 'spenden');
  z.lauf.quests[0] = questZiehen(z);
  z.lauf.spenden += z.lauf.quests[0].ziel; questPruefen(z);
  assert.ok(questFertig(z, 0));
});

test('Quest-Truhe: nur wenn geschafft; gibt Karten, Segen, Spenden; an ihre Stelle kommt eine neue Art', () => {
  const z = neu();
  assert.equal(questTruheOeffnen(z, 0), null);
  questZaehlen(z, 'stufen', 50);
  const segen = z.dauerhaft.segen, spenden = z.lauf.spenden;
  const r = questTruheOeffnen(z, 0, () => 0.5);
  assert.equal(kartenSumme(r.karten), QUEST_TRUHE.karten + questKartenPlus(z)); // ab 0.35.0: + Gabe der Kinderkirche, falls sie auf Platz 1 liegt
  assert.ok(r.segen >= QUEST_TRUHE.segenMin && r.segen <= QUEST_TRUHE.segenMax);
  assert.equal(z.dauerhaft.segen, segen + r.segen);
  assert.ok(r.spenden > 0 && z.lauf.spenden > spenden);
  assert.equal(z.lauf.quests[0].art, QUESTS[3].art);
  assert.equal(z.lauf.quests[0].stand, 0);
  assert.equal(new Set(z.lauf.quests.map((q) => q.art)).size, 3);
});

test('ab 0.20.0: Segen aus der Quest-Truhe zählt für eine laufende Segen-Quest (Kontostand)', () => {
  const z = neu();
  z.dauerhaft.questNr = QUESTS.findIndex((q) => q.art === 'segen');
  z.lauf.quests[1] = questZiehen(z);
  questZaehlen(z, 'stufen', 1e9);
  const r = questTruheOeffnen(z, 0, () => 0.5);
  questPruefen(z);
  assert.equal(z.lauf.quests[1].stand, Math.min(z.lauf.quests[1].ziel, r.segen));
  assert.ok(r.segen > 0);
});

test('Quest-Truhe kann seltene Karten geben', () => {
  const z = neu();
  questZaehlen(z, 'stufen', 50);
  const r = questTruheOeffnen(z, 0, () => 0.001);
  assert.ok(r.karten.length > 0);
});

test('Prestige: Quests neu gezogen, Fortschritt weg; Spielstand behält sie; alter Stand mit lauf.quest wird übernommen', () => {
  const sp = speicherAttrappe();
  const z = laden(MINISTRIES, sp); questSichern(z);
  questZaehlen(z, 'stufen', 7);
  speichern(z, Date.now(), sp);
  const z2 = laden(MINISTRIES, sp);
  assert.equal(questSichern(z2), false);
  assert.equal(z2.lauf.quests[0].stand, 7);
  for (const id of z2.lauf.plaetze) { z2.lauf.spenden = 1e15; bauen(z2, MINISTRIES.find((x) => x.id === id)); }
  z2.lauf.ministries[z2.lauf.plaetze[6]].stufe = REGELN.prestigeAbStufe;
  assert.ok(prestige(z2, MINISTRIES));
  assert.equal(questSichern(z2), true);
  assert.ok(z2.lauf.quests.every((q) => q.stand === 0));
  const alt = neu(); delete alt.lauf.quests; alt.lauf.quest = { art: 'karren', ziel: 1, stand: 1 };
  questSichern(alt);
  assert.equal(alt.lauf.quests[0].art, 'karren');
  assert.equal(alt.lauf.quests.length, 3);
});

test('Kaputte Quest im Spielstand wird ersetzt', () => {
  const z = neu();
  z.lauf.quests[1] = { art: 'quatsch', ziel: NaN };
  assert.equal(questSichern(z), true);
  assert.equal(z.lauf.quests.length, 3);
  assert.ok(z.lauf.quests.every((q) => QUESTS.some((v) => v.art === q.art)));
});

// ---------- 0.19.2: Filter in der Kartenübersicht ----------
import { ansichtPruefen, filterUmschalten, charakterAufFeld, neueAnsicht, gruppeUmschalten } from '../js/logik/sammlung.js';
import { ALLE_CHARAKTERE } from '../js/inhalte/mitarbeiter/index.js';
import { saeen } from './hilfen.mjs';
const zufall = saeen(); // fester Seed: Tests hängen nicht vom echten Zufall ab

test('0.19.2: Filter Verbesserbar/Aktuell live schalten, werden gemerkt und geprüft', () => {
  let a = neueAnsicht();
  assert.deepEqual(a.filter, { verbesserbar: false, live: false, ohneFehlende: false });
  a = filterUmschalten(a, 'live');
  assert.equal(a.filter.live, true);
  assert.deepEqual(ansichtPruefen(JSON.parse(JSON.stringify(a))).filter, { verbesserbar: false, live: true, ohneFehlende: false });
  assert.deepEqual(ansichtPruefen({ filter: { live: 'ja' } }).filter, { verbesserbar: false, live: false, ohneFehlende: false });
});

test('0.38.0: Haken „Fehlende“ und zuklappbare Seltenheits-Gruppen werden gemerkt und geprüft', () => {
  let a = neueAnsicht();
  assert.deepEqual(a.gruppenZu, { ministry: [], charakter: [] });
  a = filterUmschalten(a, 'ohneFehlende');
  assert.equal(a.filter.ohneFehlende, true);
  a = gruppeUmschalten(a, 'ministry', 'selten');
  a = gruppeUmschalten(a, 'charakter', 'episch');
  assert.deepEqual(a.gruppenZu, { ministry: ['selten'], charakter: ['episch'] });
  const geladen = ansichtPruefen(JSON.parse(JSON.stringify(a)));
  assert.deepEqual(geladen.gruppenZu, a.gruppenZu);
  assert.equal(geladen.filter.ohneFehlende, true);
  assert.deepEqual(gruppeUmschalten(a, 'ministry', 'selten').gruppenZu.ministry, []);
  assert.equal(gruppeUmschalten(a, 'ministry', 'quatsch'), a);
  assert.deepEqual(ansichtPruefen({ gruppenZu: { ministry: ['quatsch', 'selten'], charakter: 'x' } }).gruppenZu, { ministry: ['selten'], charakter: [] });
  assert.deepEqual(ansichtPruefen({ sortierung: 'level' }).gruppenZu, { ministry: [], charakter: [] }); // alter gemerkter Stand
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

test('0.19.4: geöffnete Quest-Truhe zählt für „Öffne Truhen“', () => {
  const z = neu();
  z.dauerhaft.questNr = QUESTS.findIndex((q) => q.art === 'truhen');
  z.lauf.quests[1] = questZiehen(z, () => 0); // Ziel 2
  questZaehlen(z, 'stufen', 50);
  questTruheOeffnen(z, 0, () => 0.5);
  assert.equal(z.lauf.quests[1].art, 'truhen');
  assert.equal(z.lauf.quests[1].stand, 1);
});
