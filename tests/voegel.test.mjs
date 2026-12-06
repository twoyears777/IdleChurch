// Tests für 0.33.0: Vogel-Update (12 echte Vogelarten zum Antippen, entdeckte Arten dauerhaft). Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { VOEGEL } from '../js/inhalte/voegel.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { neuerLauf, neuDauerhaft, ergaenzen, standUebernehmen } from '../js/logik/speicher.js';
import {
  vogelWaehlen, truppGroesse, vogelPauseMs, voegelPruefen, voegelVereinigen, vogelEntdecken, entdeckteVoegel,
  istEntdeckt, vogelArt, VOGEL_ANZAHL,
} from '../js/logik/voegel.js';
import { saeen } from './hilfen.mjs';
const zufall = saeen(); // fester Seed: Tests hängen nicht vom echten Zufall ab

const IDS = ['amsel', 'rotkehlchen', 'kohlmeise', 'blaumeise', 'spatz', 'buchfink', 'star', 'elster', 'eichelhaeher', 'buntspecht', 'rauchschwalbe', 'weissstorch',
  'halsbandsittich', 'eisvogel', 'allfarblori', 'ara', 'riesentukan']; // ab 0.54.0

// gleichmäßige Zufallsfolge (deterministisch)
function folge(n) { let i = 0; return () => ((i++ % n) + 0.5) / n; }

test('genau die 12 abgesprochenen Arten, jede mit Name und Funfact (höchstens ca. 90 Zeichen)', () => {
  assert.deepEqual(VOEGEL.arten.map((a) => a.id).sort(), [...IDS].sort());
  assert.equal(VOGEL_ANZAHL, 17);
  for (const id of IDS) {
    const t = TEXTE.voegel.arten[id];
    assert.ok(t?.name && t?.fakt, `Text fehlt: ${id}`);
    assert.ok(t.fakt.length <= 95, `${id}: Funfact zu lang (${t.fakt.length})`);
  }
  for (const a of VOEGEL.arten) assert.ok(a.gewicht > 0, `${a.id}: Gewicht`);
});

test('Häufigkeit: häufige Arten oft, Weißstorch selten, nie dieselbe Art zweimal hintereinander', () => {
  const n = 20000;
  const z = folge(n);
  const zaehler = {};
  let letzte = null;
  for (let i = 0; i < n; i++) {
    const a = vogelWaehlen(zufall, letzte);
    assert.notEqual(a.id, letzte);
    letzte = a.id;
    zaehler[a.id] = (zaehler[a.id] || 0) + 1;
  }
  assert.ok(zaehler.spatz > zaehler.blaumeise && zaehler.blaumeise > zaehler.rauchschwalbe && zaehler.rauchschwalbe > zaehler.weissstorch);
  assert.ok(zaehler.weissstorch / n < 0.015, 'Storch zu häufig');
  // ohne Ausschluss: Auswahl folgt genau den Gewichten (gleichmäßige Folge über alle Gewichte)
  const summe = VOEGEL.arten.reduce((s, a) => s + a.gewicht, 0);
  const genau = {};
  for (let i = 0; i < n; i++) { const a = vogelWaehlen(z); genau[a.id] = (genau[a.id] || 0) + 1; }
  for (const a of VOEGEL.arten) assert.ok(Math.abs(genau[a.id] / n - a.gewicht / summe) < 0.002, a.id);
  assert.equal(vogelWaehlen(() => 0.999999).id, VOEGEL.arten.at(-1).id);
});

test('Trupp nur bei Staren, Pausen im Bereich aus den Inhalten', () => {
  assert.equal(truppGroesse(vogelArt('amsel'), () => 0.99), 1);
  const star = vogelArt('star');
  assert.equal(truppGroesse(star, () => 0), star.trupp[0]);
  assert.equal(truppGroesse(star, () => 0.9999), star.trupp[1]);
  assert.equal(vogelPauseMs(false, () => 0), VOEGEL.abstandSek[0] * 1000);
  assert.equal(vogelPauseMs(false, () => 1), VOEGEL.abstandSek[1] * 1000);
  assert.equal(vogelPauseMs(true, () => 0), VOEGEL.ersterSek[0] * 1000);
});

test('Entdecken: erstes Antippen zählt, zweites nicht, unbekannte Arten nie', () => {
  const d = neuDauerhaft(MINISTRIES);
  assert.deepEqual(d.voegel, []);
  assert.equal(vogelEntdecken(d, 'amsel'), true);
  assert.equal(vogelEntdecken(d, 'amsel'), false);
  assert.equal(vogelEntdecken(d, 'pinguin'), false);
  assert.equal(vogelEntdecken(d, 'weissstorch'), true);
  assert.deepEqual(d.voegel, ['amsel', 'weissstorch']);
  assert.equal(entdeckteVoegel(d), 2);
  assert.ok(istEntdeckt(d, 'amsel') && !istEntdeckt(d, 'spatz'));
});

test('Speicher: alte Spielstände ohne Vögel lesbar, kaputte Listen bereinigt', () => {
  const lauf = neuerLauf(MINISTRIES);
  const alt = neuDauerhaft(MINISTRIES);
  delete alt.voegel;
  ergaenzen(lauf, alt, MINISTRIES);
  assert.deepEqual(alt.voegel, []);
  const kaputt = neuDauerhaft(MINISTRIES);
  kaputt.voegel = ['amsel', 'amsel', 7, null, 'dodo', 'star'];
  ergaenzen(neuerLauf(MINISTRIES), kaputt, MINISTRIES);
  assert.deepEqual(kaputt.voegel, ['amsel', 'star']);
  assert.deepEqual(voegelPruefen('amsel'), []);
});

test('Konto: beim Übernehmen eines Stands gehen entdeckte Vögel beider Seiten nicht verloren', () => {
  assert.deepEqual(voegelVereinigen(['amsel', 'star'], ['star', 'elster', 'x']), ['amsel', 'star', 'elster']);
  const speicher = new Map();
  const sp = { getItem: (k) => speicher.get(k) ?? null, setItem: (k, v) => speicher.set(k, String(v)), removeItem: (k) => speicher.delete(k) };
  const wolke = { lauf: neuerLauf(MINISTRIES), dauerhaft: { ...neuDauerhaft(MINISTRIES), voegel: ['spatz'] }, zuletzt: 2 };
  const lokal = { lauf: neuerLauf(MINISTRIES), dauerhaft: { ...neuDauerhaft(MINISTRIES), voegel: ['weissstorch'] }, zuletzt: 1 };
  assert.ok(standUebernehmen(wolke, lokal, sp));
  const roh = JSON.parse(speicher.get('idlechurch_dauerhaft'));
  const d = roh.wert ?? roh;
  assert.deepEqual(d.voegel, ['spatz', 'weissstorch']);
  assert.deepEqual(wolke.dauerhaft.voegel, ['spatz'], 'Stand aus dem Konto bleibt unverändert');
});
