// Ab 0.86.1 (Wunsch Lukas 10.12.2026, Notizen aus der Charakter-Übersicht): überarbeitete Gaben mit Schalter „gabenneu“.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGELN } from '../js/inhalte/regeln.js';
import { MITARBEITER, BESONDERE, charakterFuer } from '../js/inhalte/mitarbeiter/index.js';
import { alleMinistriesFaktor, mariaBonusPlus } from '../js/logik/formeln.js';
import { schalterSetzen } from '../js/logik/schalter.js';
import { neuerLauf, neuDauerhaft, ergaenzen } from '../js/logik/speicher.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { zeitSegenWert } from '../js/logik/zeitsegen.js';
import { ruthWerte } from '../js/logik/ruth.js';
import { offlineAnteil, sammlungFaktorFuer } from '../js/logik/spiel.js';
import { SCHALTER } from '../js/inhalte/schalter.js';
import { PRUEFUNGEN } from '../js/inhalte/pruefungen.js';

const ALLE = [...MITARBEITER, ...BESONDERE];
const c = (id) => charakterFuer(id);
const rund = (x) => Math.round(x * 1000) / 1000;
const aus = () => schalterSetzen({});
const an = () => schalterSetzen({ gabenneu: true });

test('Schalter gabenneu: Voreinstellung aus, alte Werte; an: neue Werte', () => {
  assert.equal(SCHALTER.voreinstellung.gabenneu, false);
  aus();
  assert.equal(rund(alleMinistriesFaktor(c('adam').geschwindigkeitBonus, 10)), 2.9);
  assert.equal(rund(alleMinistriesFaktor(c('maria').alleMinistries, 30)), 3.2);
  an();
  for (const id of ['adam', 'jona', 'gideon']) {
    assert.equal(rund(alleMinistriesFaktor(c(id).geschwindigkeitBonus, 1)), 2.5, id);
    assert.equal(rund(alleMinistriesFaktor(c(id).geschwindigkeitBonus, 10)), 3.85, id);
    assert.equal(rund(alleMinistriesFaktor(c(id).geschwindigkeitBonus, 30)), 5.35, id);
  }
  assert.equal(rund(alleMinistriesFaktor(c('lazarus').ministryBonus, 30)), 4.35);
  assert.equal(rund(alleMinistriesFaktor(c('maria').alleMinistries, 10)), 2.47);
  assert.equal(rund(alleMinistriesFaktor(c('maria').alleMinistries, 30)), 3.77);
  assert.equal(rund(mariaBonusPlus(c('josef').mariaBonus, 10)), 0.92);
  assert.equal(rund(mariaBonusPlus(c('josef').mariaBonus, 30)), 1.72);
  assert.equal(rund(alleMinistriesFaktor(c('mirjam').alleGeschwindigkeit, 30)), 3.02);
  assert.equal(ruthWerte(10).faktor, 3.5);
  assert.equal(ruthWerte(30).faktor, 6);
  assert.equal(rund(sammlungFaktorFuer(c('salomo'), 10, 40)), 2.12);
  assert.equal(rund(sammlungFaktorFuer(c('salomo'), 30, 40)), 2.92);
  aus();
});

test('gabenneu: Tabellen (Kain, Gabriel, Abraham, Timotheus) – 30 Level, jedes Level besser', () => {
  an();
  assert.deepEqual(zeitSegenWert(c('kain'), 1), { segen: 6, sek: 120 * 60 });
  assert.deepEqual(zeitSegenWert(c('gabriel'), 30), { segen: 24, sek: 60 * 60 });
  assert.deepEqual(zeitSegenWert(c('abraham'), 1), { karten: 1, sek: 600 * 60 });
  assert.equal(zeitSegenWert(c('timotheus'), 1).sek, 600 * 60);
  assert.equal(zeitSegenWert(c('timotheus'), 10).sek, 300 * 60);
  assert.equal(zeitSegenWert(c('timotheus'), 30).sek, 180 * 60);
  const rate = (x, lv) => { const w = zeitSegenWert(x, lv); return (w.segen ?? w.karten ?? w.hochrechnung) / w.sek; };
  for (const id of ['kain', 'gabriel', 'abraham', 'timotheus']) {
    const x = c(id);
    const l = x.zeitSegen || x.zeitKarten || x.zeitSpenden;
    assert.equal(l.length, REGELN.mitarbeiterMaxLevel, id);
    for (let lv = 2; lv <= 30; lv++) assert.ok(rate(x, lv) > rate(x, lv - 1), `${id} Lv. ${lv}`);
  }
  aus();
  assert.deepEqual(zeitSegenWert(c('kain'), 1), { segen: 3, sek: 180 * 60 });
});

test('gabenneu: Hirte – Offline-Anteil höchstens 120 % (aus: 100 %)', () => {
  const z = { lauf: neuerLauf(MINISTRIES), dauerhaft: neuDauerhaft(MINISTRIES) };
  z.dauerhaft.mitarbeiter.hirte = { level: 30, anzahl: 0 };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  z.lauf.charaktere = ['hirte'];
  aus();
  assert.equal(offlineAnteil(z), 1);
  an();
  assert.equal(offlineAnteil(z), REGELN.offlineAnteilMaxGabenNeu);
  assert.equal(REGELN.offlineAnteilMaxGabenNeu, 1.2);
  aus();
});

test('gabenneu: jedes Feld in gabenNeu gibt es auch ohne Schalter (alte Werte bleiben lesbar)', () => {
  aus();
  for (const x of ALLE.filter((y) => y.gabenNeu)) for (const k of Object.keys(x.gabenNeu)) assert.ok(x[k] !== undefined && x[k] !== x.gabenNeu[k], `${x.id}.${k}`);
});

test('gabenneu: Josua „Die Mauern fallen“ ab Lv. 15 (2× ab Lv. 25) – Prüfung streichen + 10 Segen; aus: gibt es nicht', async () => {
  const { josuaWerte, josuaRest } = await import('../js/logik/josua.js');
  const { pruefungMauern } = await import('../js/logik/spiel.js');
  const mit = (lv) => {
    const z = { lauf: neuerLauf(MINISTRIES), dauerhaft: neuDauerhaft(MINISTRIES) };
    z.dauerhaft.mitarbeiter.josua = { level: lv, anzahl: 0 };
    ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
    z.lauf.pruefungen = PRUEFUNGEN.slice(0, 3).map((p) => p.id);
    z.lauf.auswahl = { offen: true, gewuerfelt: 0, gestrichen: 0 };
    z.dauerhaft.segen = 100;
    return z;
  };
  aus();
  assert.equal(josuaWerte(30).mauern, undefined);
  assert.equal(pruefungMauern(mit(30), 0), 0);
  an();
  assert.equal(josuaWerte(14).mauern, undefined);
  assert.equal(josuaWerte(15).mauern, 1);
  assert.equal(josuaWerte(25).mauern, 2);
  assert.equal(josuaWerte(30).streichen, 2);
  assert.equal(josuaWerte(20).neuWuerfeln, 4);
  const z = mit(25);
  assert.deepEqual([josuaRest(z).mauern, josuaRest(z).mauernSegen], [2, 10]);
  assert.equal(pruefungMauern(z, 0), 10);
  assert.equal(z.dauerhaft.segen, 110);
  assert.equal(z.lauf.pruefungen.length, 2);
  assert.ok(pruefungMauern(z, 0) > 0);
  assert.equal(pruefungMauern(z, 0), 0, 'nur 2× pro Durchlauf');
  assert.equal(z.lauf.pruefungen.length, 1);
  assert.equal(pruefungMauern(mit(14), 0), 0);
  aus();
});
