// Tests für 0.57.0: Kain und Abel, Isaak (Brunnen), Jakob (Lea/Rahel), Familien-Bonus Abraham/Isaak/Jakob. Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGELN } from '../js/inhalte/regeln.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { charakterFuer, BESONDERE } from '../js/inhalte/mitarbeiter/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { neuerLauf, neuDauerhaft, ergaenzen, startMitarbeiter } from '../js/logik/speicher.js';
import { alleFaktor } from '../js/logik/spiel.js';
import { zeitSegenRest, zeitSegenAbholen, zeitSegenPruefen, zeitSegenWert, brunnenGraben } from '../js/logik/zeitsegen.js';
import { gabeGesperrt } from '../js/logik/kain.js';
import { familieKomplett, familienFaktor } from '../js/logik/familie.js';
import { brunnenFaktor, brunnenAnzahl, brunnenGezaehlt } from '../js/logik/isaak.js';
import { jakobBelohnung, jakobAbholen } from '../js/logik/jakob.js';
import { charakterEmpfehlung } from '../js/logik/charakterauswahl.js';
import { karteDerStufe } from '../js/logik/karten.js';
import { saeen } from './hilfen.mjs';
saeen();

const FEST = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id);
const neu = () => {
  const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  startMitarbeiter(z.lauf, z.dauerhaft);
  return z;
};
const geben = (z, id, level = 1) => { z.dauerhaft.mitarbeiter[id] = { level, anzahl: 0 }; };
const kain = charakterFuer('kain'), abel = charakterFuer('abel'), isaak = charakterFuer('isaak'), jakob = charakterFuer('jakob');
const T0 = 1_000_000_000_000;

test('Die vier neuen Charaktere: Seltenheit, ohne Ministry, in den Töpfen ihrer Seltenheit', () => {
  assert.equal(kain.seltenheit, 'selten');
  assert.equal(abel.seltenheit, 'sehrSelten');
  assert.equal(isaak.seltenheit, 'episch');
  assert.equal(jakob.seltenheit, 'episch');
  for (const c of [kain, abel, isaak, jakob]) {
    assert.ok(BESONDERE.includes(c));
    assert.equal(c.ministry, null);
    assert.ok(karteDerStufe(c.seltenheit).some((k) => k.id === c.id), c.id);
  }
  for (const c of [kain, abel, isaak, jakob]) {
    const l = c.zeitSegen || c.zeitBrunnen || c.zeitDienst;
    assert.equal(l.length, REGELN.mitarbeiterMaxLevel, c.id);
  }
});

test('Kain ohne Abel bewirkt nichts, Abel allein bringt Segen', () => {
  const z = neu();
  geben(z, 'kain', 3);
  assert.ok(gabeGesperrt(z, kain));
  zeitSegenPruefen(z, T0);
  assert.equal(zeitSegenRest(z, kain, T0 + 1e10), null);
  assert.equal(zeitSegenAbholen(z, kain, T0 + 1e10), 0);
  const z2 = neu();
  geben(z2, 'abel', 1);
  assert.ok(!gabeGesperrt(z2, abel));
  zeitSegenPruefen(z2, T0);
  assert.ok(zeitSegenAbholen(z2, abel, T0 + zeitSegenWert(abel, 1).sek * 1000) >= 1);
});

test('Kain + Abel: Abels Gabe ruht, Kain bringt Segen; Abel nicht gewählt → Kain wirkungslos', () => {
  const z = neu();
  geben(z, 'kain', 1); geben(z, 'abel', 10);
  assert.ok(!gabeGesperrt(z, kain));
  assert.ok(gabeGesperrt(z, abel));
  zeitSegenPruefen(z, T0);
  assert.equal(zeitSegenRest(z, abel, T0), null);
  const fertig = T0 + zeitSegenWert(kain, 1).sek * 1000;
  assert.equal(zeitSegenAbholen(z, abel, fertig), 0);
  assert.ok(zeitSegenAbholen(z, kain, fertig) >= 3);
  // Durchlauf ohne Abel: Kain bewirkt nichts, Abel (nicht dabei) natürlich auch nicht
  z.lauf.charaktere = ['kain'];
  assert.ok(gabeGesperrt(z, kain));
  // Durchlauf ohne Kain: Abel wirkt
  z.lauf.charaktere = ['abel'];
  assert.ok(!gabeGesperrt(z, abel));
});

test('Balancing Kain/Abel: zusammen deutlich mehr als Abel allein, auf Lv. 10 nur knapp über zwei Segen-Charakteren', () => {
  const proStunde = (c, lv) => { const w = zeitSegenWert(c, lv); return w.segen / (w.sek / 3600); };
  const david = charakterFuer('david'), gabriel = charakterFuer('gabriel');
  for (let lv = 1; lv <= 10; lv++) {
    assert.ok(proStunde(kain, lv) >= 2 * proStunde(abel, lv), `Lv. ${lv}`);
    if (lv > 1) assert.ok(proStunde(kain, lv) >= proStunde(kain, lv - 1) && proStunde(abel, lv) >= proStunde(abel, lv - 1), `steigt Lv. ${lv}`);
  }
  assert.ok(proStunde(kain, 10) <= 1.2 * (proStunde(gabriel, 10) + proStunde(david, 10)));
});

test('Empfehlung: Kain nur zusammen mit Abel', () => {
  const z = neu();
  for (const id of ['kain', 'maria', 'david', 'daniel', 'lazarus', 'adam']) geben(z, id, 1);
  assert.ok(!charakterEmpfehlung(z).includes('kain'));
  geben(z, 'abel', 1);
  const e = charakterEmpfehlung(z);
  assert.ok(!e.includes('kain') || e.includes('abel'));
});

test('Isaak: Brunnen nach Zeit, +Prozent je Brunnen, Rehobot zählt doppelt, höchstens max, Prestige setzt zurück', () => {
  const z = neu();
  geben(z, 'isaak', 1);
  assert.equal(brunnenFaktor(z), 1);
  zeitSegenPruefen(z, T0);
  const w = zeitSegenWert(isaak, 1);
  assert.deepEqual([w.max, w.prozent, w.sek], [3, 10, 7200]);
  assert.equal(brunnenGraben(z, isaak, T0 + 1000), 0); // noch nicht fertig
  let t = T0;
  for (let i = 1; i <= 3; i++) { t += w.sek * 1000; assert.equal(brunnenGraben(z, isaak, t), i); }
  assert.equal(brunnenGezaehlt(3), 4);
  assert.ok(Math.abs(brunnenFaktor(z) - 1.4) < 1e-9); // 3 Brunnen, Rehobot doppelt: 4 × 10 %
  assert.ok(Math.abs(alleFaktor(z) - 1.4) < 1e-9);
  // voll: keine Uhr mehr, kein weiterer Brunnen
  assert.equal(zeitSegenRest(z, isaak, t + 1e10), null);
  assert.equal(brunnenGraben(z, isaak, t + 1e10), 0);
  // neuer Durchlauf: Brunnen weg
  const lauf = neuerLauf(MINISTRIES, FEST);
  ergaenzen(lauf, z.dauerhaft, MINISTRIES);
  z.lauf = lauf;
  assert.equal(brunnenAnzahl(z), 0);
  assert.equal(brunnenFaktor(z), 1);
});

test('Jakob: erst Lea (klein), dann Rahel (groß), danach von vorn', () => {
  const z = neu();
  geben(z, 'jakob', 1);
  zeitSegenPruefen(z, T0);
  const sek = zeitSegenWert(jakob, 1).sek;
  assert.equal(sek, 7 * 3600);
  assert.equal(jakobAbholen(z, jakob, T0 + 1000), null);
  const lea = jakobBelohnung(z, 1);
  assert.equal(lea.rahel, false);
  const r1 = jakobAbholen(z, jakob, T0 + sek * 1000);
  assert.equal(r1.rahel, false);
  assert.ok(r1.segen >= 5);
  const rahel = jakobBelohnung(z, 1);
  assert.equal(rahel.rahel, true);
  assert.ok(rahel.segen > lea.segen);
  const r2 = jakobAbholen(z, jakob, T0 + 2 * sek * 1000);
  assert.equal(r2.rahel, true);
  assert.ok(r2.karten.length >= 1);
  assert.equal(jakobBelohnung(z, 1).rahel, false);
  // höheres Level: kürzerer Dienst, mehr Segen
  assert.ok(zeitSegenWert(jakob, 10).sek < sek);
  assert.ok(jakobBelohnung(z, 10).segen > jakobBelohnung(z, 1).segen);
});

test('Familien-Bonus: nur mit Abraham, Isaak und Jakob zusammen', () => {
  const z = neu();
  geben(z, 'isaak', 1); geben(z, 'jakob', 1);
  assert.ok(!familieKomplett(z));
  assert.equal(familienFaktor(z, 'jakob'), 1);
  const ohne = jakobBelohnung(z, 1).segen;
  geben(z, 'abraham', 1);
  assert.ok(familieKomplett(z));
  const f = REGELN.familienBoni.find((x) => x.id === 'erzvaeter').faktor;
  assert.equal(familienFaktor(z, 'isaak'), f);
  assert.equal(familienFaktor(z, 'daniel'), 1);
  assert.equal(jakobBelohnung(z, 1).segen, Math.round(ohne * f));
  // Abraham: Wartezeit ÷ Faktor
  zeitSegenPruefen(z, T0);
  const abraham = charakterFuer('abraham');
  assert.ok(Math.abs(zeitSegenRest(z, abraham, T0) - zeitSegenWert(abraham, 1).sek / f) < 1e-6);
  // Isaak: Brunnen-Bonus × Faktor
  z.lauf.brunnen = 1;
  assert.ok(Math.abs(brunnenFaktor(z) - (1 + 0.1 * f)) < 1e-9);
  // einer nicht gewählt → kein Bonus
  z.lauf.charaktere = ['isaak', 'jakob'];
  assert.ok(!familieKomplett(z));
});

test('Alte Spielstände: Brunnen und Jakobs Dienst werden ergänzt', () => {
  const z = neu();
  delete z.lauf.brunnen; delete z.dauerhaft.jakobRahel;
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  assert.equal(z.lauf.brunnen, 0);
  assert.equal(z.dauerhaft.jakobRahel, false);
});
