// Tests für 0.18.0: Timotheus, Zachäus, Startbonus ×1,3, Ertrag ×2 pro Level, Erfolg „Gesammelte Karten“. Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGELN } from '../js/inhalte/regeln.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { charakterFuer, GEWOEHNLICHE_CHARAKTERE } from '../js/inhalte/mitarbeiter/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { ERFOLGE } from '../js/inhalte/erfolge.js';
import { neuerLauf, neuDauerhaft, ergaenzen, startMitarbeiter } from '../js/logik/speicher.js';
import { nochZiehbareKarten, gewoehnlicheKarten, kartenGeben } from '../js/logik/karten.js';
import { zeitSegenPruefen, zeitSegenRest, zeitSpendenAbholen, zeitSpendenBetrag, ZEIT_KARTEN_CHARAKTERE } from '../js/logik/zeitsegen.js';
import { ministryBonusFaktor, spendenProSekunde } from '../js/logik/spiel.js';
import { mitarbeiterBoni } from '../js/logik/formeln.js';
import { aktiveMinistries } from '../js/logik/plaetze.js';
import { erfolgWert } from '../js/logik/erfolge.js';

const FEST = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id);
const neu = () => {
  const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  startMitarbeiter(z.lauf, z.dauerhaft);
  return z;
};
const A = () => aktiveMinistries(Z);
let Z = null;
const t0 = 1_000_000_000_000;
const timotheus = charakterFuer('timotheus');
const zachaeus = charakterFuer('zachaeus');

test('Charaktere der Ministries: Lv. 1 Spenden ×1,3, gerade Level ×2, ungerade Geschwindigkeit ×2', () => {
  assert.deepEqual(mitarbeiterBoni(1), { ertrag: 1.3, geschwindigkeit: 1 });
  assert.deepEqual(mitarbeiterBoni(2), { ertrag: 2.6, geschwindigkeit: 1 });
  assert.deepEqual(mitarbeiterBoni(3), { ertrag: 2.6, geschwindigkeit: REGELN.mitarbeiterGeschwindigkeitFaktor });
});

test('Timotheus und Zachäus sind gewöhnlich und kommen aus normalen Ziehungen', () => {
  assert.equal(timotheus.seltenheit, 'gewoehnlich');
  assert.equal(zachaeus.seltenheit, 'gewoehnlich');
  assert.ok(GEWOEHNLICHE_CHARAKTERE.includes(timotheus) && GEWOEHNLICHE_CHARAKTERE.includes(zachaeus));
  const z = neu();
  const ziehbar = nochZiehbareKarten(z).map((k) => k.id);
  assert.ok(ziehbar.includes('timotheus') && ziehbar.includes('zachaeus'));
  assert.ok(gewoehnlicheKarten().some((k) => k.id === 'timotheus'));
  assert.ok(!ZEIT_KARTEN_CHARAKTERE.includes(timotheus), 'Timotheus bringt keine Karten');
  kartenGeben(z, [{ art: 'charakter', id: 'timotheus' }], { freischalten: false });
  assert.equal(z.dauerhaft.mitarbeiter.timotheus.level, 1);
});

test('Timotheus: Spenden = automatisierter Ertrag pro Sekunde × 30 min, alle 12 h', () => {
  const z = neu(); Z = z;
  z.dauerhaft.mitarbeiter.timotheus = { level: 1 };
  zeitSegenPruefen(z, t0);
  assert.equal(zeitSegenRest(z, timotheus, t0), 12 * 3600);
  assert.equal(zeitSpendenAbholen(z, timotheus, t0 + 1000, A()), 0, 'noch nicht bereit');
  z.lauf.ministries.bibel.stufe = Math.max(1, z.lauf.ministries.bibel.stufe);
  z.lauf.ministries.bibel.automatisch = true;
  const proSek = spendenProSekunde(z, A()).summe;
  assert.ok(proSek > 0);
  assert.equal(zeitSpendenBetrag(z, timotheus, A()), proSek * 30 * 60);
  const vorher = z.lauf.spenden;
  const t = t0 + 12 * 3600e3;
  assert.equal(zeitSpendenAbholen(z, timotheus, t, A()), proSek * 1800);
  assert.equal(z.lauf.spenden, vorher + proSek * 1800);
  assert.equal(zeitSegenRest(z, timotheus, t), 12 * 3600, 'neuer Countdown');
  z.dauerhaft.mitarbeiter.timotheus.level = 10;
  assert.equal(zeitSpendenBetrag(z, timotheus, A()), proSek * 120 * 60);
  assert.equal(timotheus.zeitSpenden[9].minuten, 360);
});

test('Zachäus: ×1,3 nur auf die Krabbelgruppe, +0,1 pro Level', () => {
  const z = neu();
  assert.equal(ministryBonusFaktor(z, 'krabbelgruppe'), 1);
  z.dauerhaft.mitarbeiter.zachaeus = { level: 1 };
  assert.equal(ministryBonusFaktor(z, 'krabbelgruppe'), 1.3);
  assert.equal(ministryBonusFaktor(z, 'bibel'), 1);
  z.dauerhaft.mitarbeiter.zachaeus.level = 3;
  assert.equal(ministryBonusFaktor(z, 'krabbelgruppe'), 1.5);
  assert.equal(zachaeus.stehtBei, 'krabbelgruppe');
});

test('Erfolg „Gesammelte Karten“: verschiedene Karten im Besitz, erste Stufe 25', () => {
  const e = ERFOLGE.liste.find((x) => x.id === 'karten');
  assert.equal(e.stufen[0], 25);
  const z = neu();
  const frei = Object.values(z.dauerhaft.karten).filter((k) => k.frei === true).length;
  assert.equal(erfolgWert(z, e), frei + Object.keys(z.dauerhaft.mitarbeiter).length);
  z.dauerhaft.mitarbeiter.timotheus = { level: 1, anzahl: 5 };
  assert.equal(erfolgWert(z, e), frei + Object.keys(z.dauerhaft.mitarbeiter).length);
});
