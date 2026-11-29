// Tests für 0.16.0: neue Ministries mit Karte zum Freischalten, Start mit 7 Ministries und 1 Mitarbeiter,
// seltene Ministries etwas stärker.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGELN } from '../js/inhalte/regeln.js';
import { MINISTRIES, START_MINISTRIES } from '../js/inhalte/ministries/index.js';
import { mitarbeiterFuer } from '../js/inhalte/mitarbeiter/index.js';
import { verfuegbareMinistries } from '../js/logik/plaetze.js';
import { neuDauerhaft, laden } from '../js/logik/speicher.js';
import { kartenBoni } from '../js/logik/formeln.js';
import { kartenGeben, zufallsKarten, selteneKarte } from '../js/logik/karten.js';
import { prestige } from '../js/logik/spiel.js';

const speicherAttrappe = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
const NEU = ['krabbelgruppe', 'blasorchester', 'pfadfinder', 'jungschar', 'maennerchor'];

test('Neuer Spielstand: 7 Start-Ministries, nur der Mitarbeiter von Platz 1', () => {
  const z = laden(MINISTRIES, speicherAttrappe());
  assert.equal(z.lauf.plaetze.length, 7);
  assert.ok(z.lauf.plaetze.every((id) => START_MINISTRIES.some((m) => m.id === id)), 'nur Start-Ministries');
  const ma = mitarbeiterFuer(z.lauf.plaetze[0]);
  assert.deepEqual(Object.keys(z.dauerhaft.mitarbeiter), [ma.id]);
});

test('Ministries ohne Start-Platz kommen erst mit ihrer Karte in die Auswahl', () => {
  const z = { dauerhaft: neuDauerhaft(MINISTRIES) };
  const ids = () => verfuegbareMinistries(MINISTRIES, z.dauerhaft).map((m) => m.id);
  assert.equal(ids().length, 7);
  assert.ok(!ids().includes('senioren') && !ids().includes('pfadfinder'));
  const r = kartenGeben(z, [{ art: 'ministry', id: 'pfadfinder' }, { art: 'ministry', id: 'senioren' }]);
  assert.ok(r.every((k) => k.neu), 'erste Karte schaltet frei – auch aus Truhen (ohne freischalten)');
  assert.ok(ids().includes('pfadfinder') && ids().includes('senioren'));
  assert.equal(ids().length, 9);
});

test('Start-Ministries, die noch nicht gebaut sind, werden durch Truhen-Karten nicht freigeschaltet', () => {
  const z = { dauerhaft: neuDauerhaft(MINISTRIES) };
  assert.deepEqual(kartenGeben(z, [{ art: 'ministry', id: 'orgel' }]), []);
  assert.equal(z.dauerhaft.karten.orgel.frei, false);
});

test('Gewöhnliche gesperrte Karten kommen aus normalen Ziehungen, seltene Ministries über selteneKarte', () => {
  const z = laden(MINISTRIES, speicherAttrappe());
  let n = 0; const zufall = () => ((n = (n * 9301 + 49297) % 233280) / 233280);
  const ids = new Set(zufallsKarten(z, 300, zufall).map((k) => k.id));
  assert.ok(ids.has('krabbelgruppe') && ids.has('blasorchester') && ids.has('senioren'));
  assert.ok(!ids.has('pfadfinder'), 'seltene nicht aus normalen Ziehungen');
  const selten = new Set(Array.from({ length: 200 }, () => selteneKarte(z, zufall).id));
  for (const id of ['pfadfinder', 'jungschar', 'maennerchor']) assert.ok(selten.has(id), id);
});

test('Seltene Ministries: +10 % auf Grundwert und auf jedes Level (Lukas)', () => {
  assert.equal(REGELN.ministrySeltenFaktor.selten, 1.1);
  const pf = MINISTRIES.find((m) => m.id === 'pfadfinder');
  const kb = MINISTRIES.find((m) => m.id === 'krabbelgruppe');
  assert.equal(pf.seltenheit, 'selten');
  assert.equal(kb.seltenheit, 'gewoehnlich');
  assert.ok(Math.abs(kartenBoni(pf, 1).ertrag - 1.1) < 1e-9);
  assert.equal(kartenBoni(kb, 1).ertrag, 1);
  assert.ok(Math.abs(kartenBoni(pf, 2).ertrag - 1.1 * 2 * 1.1) < 1e-9, 'Level 2: ×2 ×1,1');
  assert.ok(kartenBoni(pf, 9).ertrag / kartenBoni(kb, 9).ertrag > 1.1, 'skaliert besser');
});

test('Neue Ministries haben keinen Mitarbeiter, Prestige zieht nur verfügbare Ministries', () => {
  for (const id of NEU) assert.equal(mitarbeiterFuer(id), null);
  const z = laden(MINISTRIES, speicherAttrappe());
  z.lauf.ministries[z.lauf.plaetze[6]].stufe = REGELN.prestigeAbStufe;
  prestige(z, MINISTRIES, () => 0.99);
  const erlaubt = new Set(verfuegbareMinistries(MINISTRIES, z.dauerhaft).map((m) => m.id));
  assert.ok(z.lauf.plaetze.every((id) => erlaubt.has(id)));
});

test('Wer den Seniorennachmittag schon hat, behält ihn (alter Spielstand)', () => {
  const s = speicherAttrappe();
  const dauerhaft = neuDauerhaft(MINISTRIES.slice(0, 8));
  dauerhaft.karten.senioren.frei = true;
  s.setItem('idlechurch_dauerhaft', JSON.stringify(dauerhaft));
  s.setItem('idlechurch_lauf', JSON.stringify({ version: 5, spenden: 0, plaetze: ['bibel', 'orgel', 'jugendkreis', 'lobpreis', 'kinderkirche', 'kirchenchor', 'jugendgottesdienst'], ministries: {} }));
  const z = laden(MINISTRIES, s);
  assert.ok(verfuegbareMinistries(MINISTRIES, z.dauerhaft).some((m) => m.id === 'senioren'));
  assert.equal(z.dauerhaft.karten.pfadfinder.frei, false, 'neue Ministries sind gesperrt');
});
