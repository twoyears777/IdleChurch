// Tests: Sprechende Charaktere (ab 0.73.0). Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GESPRAECH, ROLLEN, PAKET_ANLAESSE } from '../js/inhalte/gespraech.js';
const MOMENTE = ['truhe', 'prestige', 'rueckkehr', 'wunder']; // große Momente (eigene Anfrage)
import { ALLE_CHARAKTERE } from '../js/inhalte/mitarbeiter/index.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { REGELN } from '../js/inhalte/regeln.js';
import {
  gespraechNeu, gespraechErgaenzen, ereignisMerken, gesagtMerken, darfBlase, blaseGezeigt, paketGueltig, paketSetzen, ersetzen,
  spruchAusPaket, ersatzSpruch, sprecherWaehlen, vernachlaessigtesMinistry, prestigeNah, seltenGenug, besteKarte, anfrageDaten,
} from '../js/logik/gespraech.js';

test('jeder Charakter hat eine Rolle für die KI', () => {
  for (const c of ALLE_CHARAKTERE) assert.ok(ROLLEN[c.id], `Rolle fehlt: ${c.id}`);
});

test('Ersatz-Sprüche für jeden Anlass (klein und groß)', () => {
  for (const a of [...PAKET_ANLAESSE, ...MOMENTE]) assert.ok(TEXTE.gespraech.ersatz[a]?.length, `Ersatz fehlt: ${a}`);
  for (const a of MOMENTE) assert.equal(typeof TEXTE.gespraech.anlass[a], 'function');
});

test('höchstens eine kleine Blase alle 3 Minuten, große Momente schon nach 20 s', () => {
  const g = gespraechNeu();
  const t = 1e12;
  assert.ok(darfBlase(g, 'klein', t));
  blaseGezeigt(g, 'klein', t);
  assert.ok(!darfBlase(g, 'klein', t + 60000));
  assert.ok(!darfBlase(g, 'moment', t + 5000));
  assert.ok(darfBlase(g, 'moment', t + GESPRAECH.momentAbstandSek * 1000));
  assert.ok(darfBlase(g, 'klein', t + GESPRAECH.abstandSek * 1000));
});

test('Ereignisse: nur die letzten maxEreignisse', () => {
  const g = gespraechNeu();
  for (let i = 0; i < 15; i++) ereignisMerken(g, 'e' + i);
  assert.equal(g.ereignisse.length, GESPRAECH.maxEreignisse);
  assert.equal(g.ereignisse.at(-1), 'e14');
});

test('Platzhalter ersetzen; fehlt ein Wert, ist der Spruch unbrauchbar', () => {
  assert.equal(ersetzen('{ministry} Stufe {stufe}!', { ministry: 'Kirchenchor', stufe: 100 }), 'Kirchenchor Stufe 100!');
  assert.equal(ersetzen('{karte} auf {level}', { karte: 'Elia' }), null);
});

test('Paket: Sprüche der Reihe nach, unbrauchbare übersprungen, gilt paketStunden', () => {
  const g = gespraechNeu();
  const t = 1e12;
  paketSetzen(g, { bonus: [{ von: 'kain', text: 'A {ministry}' }, { von: 'abel', text: 'B {fehlt}' }, { von: 'abel', text: 'C' }], kaputt: 5 }, t);
  assert.ok(paketGueltig(g, t + 1000));
  assert.ok(!paketGueltig(g, t + GESPRAECH.paketStunden * 3600 * 1000 + 1));
  assert.deepEqual(spruchAusPaket(g, 'bonus', { ministry: 'Orgel' }), { von: 'kain', text: 'A Orgel' });
  assert.deepEqual(spruchAusPaket(g, 'bonus', { ministry: 'Orgel' }), { von: 'abel', text: 'C' });
  assert.equal(spruchAusPaket(g, 'tempo', {}), null);
  assert.equal(g.paket.kaputt, undefined);
});

test('Ersatz-Spruch und Sprecher-Wahl', () => {
  assert.equal(ersatzSpruch(['Hallo {karte}'], {}), null);
  assert.deepEqual(ersatzSpruch(['Hallo'], {}, () => 0), { von: null, text: 'Hallo' });
  assert.equal(sprecherWaehlen('kain', ['kain', 'abel']), 'kain');
  // KI-Satz bleibt bei seiner Figur: nicht zu sehen → null (Fehler 0.73.0: Gabriel sprach Stephanus' Käfig-Satz)
  assert.equal(sprecherWaehlen('josua', ['kain', 'abel'], () => 0), null);
  assert.equal(sprecherWaehlen('kain', ['kain', 'abel'], () => 0, 'kain'), null);
  assert.equal(sprecherWaehlen('kain', []), null);
  // Ersatz-Spruch ohne festen Sprecher: zufällige sichtbare Figur, nicht die ausgeschlossene
  assert.equal(sprecherWaehlen(null, ['kain', 'abel'], () => 0), 'kain');
  assert.equal(sprecherWaehlen(null, ['kain', 'abel'], () => 0, 'kain'), 'abel');
});

test('Paket: Sätze sichtbarer Figuren gehen vor', () => {
  const g = gespraechNeu();
  paketSetzen(g, { tempo: [{ von: 'stephanus', text: 'Käfig' }, { von: 'gabriel', text: 'Posaune' }] }, 1);
  assert.deepEqual(spruchAusPaket(g, 'tempo', {}, ['gabriel']), { von: 'gabriel', text: 'Posaune' });
  assert.deepEqual(spruchAusPaket(g, 'tempo', {}, ['abel']), { von: 'stephanus', text: 'Käfig' }); // niemand passt: Reihenfolge
});

test('vernachlässigtes Ministry und kurz vor Prestige', () => {
  assert.equal(vernachlaessigtesMinistry([{ id: 'a', stufe: 30 }, { id: 'b', stufe: 2 }]), null); // höchste zu niedrig
  assert.deepEqual(vernachlaessigtesMinistry([{ id: 'a', stufe: 200 }, { id: 'b', stufe: 12 }, { id: 'c', stufe: 0 }]), { id: 'b', stufe: 12 });
  assert.equal(vernachlaessigtesMinistry([{ id: 'a', stufe: 200 }, { id: 'b', stufe: 150 }]), null);
  assert.ok(prestigeNah(REGELN.prestigeAbStufe - 1));
  assert.ok(!prestigeNah(0));
  assert.ok(!prestigeNah(REGELN.prestigeAbStufe));
});

test('Truhe: nur Karten ab Sehr Selten sind ein großer Moment', () => {
  assert.ok(!seltenGenug('selten'));
  assert.ok(seltenGenug('sehrSelten'));
  assert.ok(seltenGenug('legendaer'));
  const selten = ALLE_CHARAKTERE.find((c) => c.seltenheit === 'selten');
  const ultra = ALLE_CHARAKTERE.find((c) => c.seltenheit === 'ultraSelten');
  assert.equal(besteKarte([{ art: 'charakter', id: selten.id }]), null);
  assert.deepEqual(besteKarte([{ art: 'charakter', id: selten.id }, { art: 'charakter', id: ultra.id }]), { name: ultra.name, seltenheit: 'ultraSelten' });
});

test('Anfrage enthält nur Spieldaten (kein Name, kein Konto)', () => {
  const g = gespraechNeu();
  ereignisMerken(g, 'Tempo-Knopf gedrückt');
  const d = anfrageDaten(g, 'moment', [{ id: 'kain', name: 'Kain', rolle: 'x' }], { prestige: 3, ministries: [], pruefungen: [] }, 'Truhe');
  assert.deepEqual(Object.keys(d).sort(), ['anlass', 'art', 'charaktere', 'ereignisse', 'gesagt', 'stand']);
  assert.equal(anfrageDaten(g, 'paket', [], {}).anlass, undefined);
});

test('Gedächtnis: zuletzt gezeigte Blasen, begrenzt, gehen mit (ab 0.98.0)', () => {
  const g = gespraechNeu();
  for (let i = 0; i < GESPRAECH.maxGesagt + 3; i++) gesagtMerken(g, 'kain', 'Satz ' + i);
  gesagtMerken(g, null, 'ohne Sprecher');
  assert.equal(g.gesagt.length, GESPRAECH.maxGesagt);
  assert.equal(g.gesagt.at(-1).text, 'Satz ' + (GESPRAECH.maxGesagt + 2));
  assert.deepEqual(anfrageDaten(g, 'paket', [], {}).gesagt, g.gesagt);
  const alt = gespraechErgaenzen({ gesagt: [{ von: 'abel', text: 'Hallo' }, { von: 1 }, 'x'] });
  assert.deepEqual(alt.gesagt, [{ von: 'abel', text: 'Hallo' }]);
  assert.deepEqual(gespraechErgaenzen({ ereignisse: [] }).gesagt, []);
});

test('kaputter gespeicherter Zustand wird neu angelegt', () => {
  assert.deepEqual(gespraechErgaenzen('quatsch'), gespraechNeu());
  const g = gespraechErgaenzen({ ereignisse: ['a', 5], letzteBlase: 7, paket: { bonus: [] } });
  assert.deepEqual(g.ereignisse, ['a']);
  assert.equal(g.letzteBlase, 7);
});

test('Edge Function: Anlässe stimmen mit dem Spiel überein', () => {
  const s = readFileSync(new URL('../werkzeuge/supabase/idlechurch-sprueche/index.ts', import.meta.url), 'utf8');
  for (const a of PAKET_ANLAESSE) assert.ok(s.includes(`"${a}"`), `Anlass fehlt in der Edge Function: ${a}`);
  assert.ok(s.includes('claude-haiku-5-5'));
});
