// Test 0.97.0: Übersicht „Dein Durchlauf“ – die Aufschlüsselung passt zu ertragSek, offlineAnteil und offlineMaxStunden.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { ALLE_CHARAKTERE } from '../js/inhalte/mitarbeiter/index.js';
import { REGELN } from '../js/inhalte/regeln.js';
import { neuerLauf, neuDauerhaft } from '../js/logik/speicher.js';
import { schalterSetzen } from '../js/logik/schalter.js';
import { ertragSek, geschwindigkeitGesamt, offlineAnteil, offlineMaxStunden, gesamtFaktor } from '../js/logik/spiel.js';
import { aktiveMinistries } from '../js/logik/plaetze.js';
import { platzFaktor } from '../js/logik/formeln.js';
import { durchlaufInfo, spendenBoni, tempoBoni, ministryBoni, offlineInfo } from '../js/logik/uebersicht.js';
import { saeen } from './hilfen.mjs';
saeen();

const nahe = (a, b, msg) => assert.ok(Math.abs(a - b) <= Math.abs(b) * 1e-9 + 1e-12, `${msg}: ${a} ≠ ${b}`);
const neu = () => ({ lauf: neuerLauf(MINISTRIES), dauerhaft: neuDauerhaft(MINISTRIES) });
// Zustand mit Charakteren (Level 5) und gebauten Ministries
function voll(ohneHirte = false) {
  const z = neu();
  for (const c of ALLE_CHARAKTERE) if (!(ohneHirte && c.id === 'hirte')) z.dauerhaft.mitarbeiter[c.id] = { level: 5, anzahl: 0 };
  for (const [i, m] of aktiveMinistries(z).entries()) { z.lauf.ministries[m.id].stufe = 12 + i; z.lauf.ministries[m.id].automatisch = true; }
  return z;
}

test('Spenden-Faktor: Produkt der Quellen = alleFaktor × spendenWirkung, Ministry-Zeile passt zu ertragSek', () => {
  schalterSetzen({});
  for (const z of [neu(), voll(), voll(true)]) {
    const b = spendenBoni(z);
    const produkt = [...b.charaktere, ...b.pruefungen, ...b.gaben].reduce((f, q) => f * q.faktor, 1);
    nahe(produkt, b.gesamt, 'Produkt der Quellen');
    for (const e of ministryBoni(z)) {
      const grund = ertragSek(z, e.ministry, e.stufe);
      nahe(e.proSek, grund, 'proSek');
      nahe(e.spendenFaktor, gesamtFaktor(z, e.ministry, e.stufe), 'Spenden-Faktor');
      nahe(e.platz, platzFaktor(e.ministry.nr), 'Platz');
      nahe(e.tempo, geschwindigkeitGesamt(z, e.ministry), 'Tempo');
      nahe(e.dauerSek, e.ministry.durchlaufSek / e.tempo, 'Dauer');
    }
  }
});

test('Tempo-Faktor für alle: Quellen ergeben das Produkt, Prüfung „Dauer“ zählt als Teiler', () => {
  const z = voll();
  z.lauf.pruefungen = ['langsam'];
  const b = tempoBoni(z);
  assert.ok(b.charaktere.length > 0, 'Ester/Kalle/Mirjam wirken');
  const produkt = [...b.charaktere, ...b.pruefungen, ...b.gaben].reduce((f, q) => f * q.faktor, 1);
  nahe(produkt, b.gesamt, 'Produkt');
  assert.ok(b.pruefungen.length === 1 && b.pruefungen[0].faktor < 1);
});

test('Offline: Aufschlüsselung mit und ohne Hirte', () => {
  for (const an of [false, true]) {
    schalterSetzen({ gabenneu: an });
    const zMit = voll();
    const zOhne = structuredClone(zMit); // gleiche Plätze und Gaben, nur ohne Hirte
    delete zOhne.dauerhaft.mitarbeiter.hirte;
    const mit = offlineInfo(zMit);
    const ohne = offlineInfo(zOhne);
    nahe(mit.anteil, offlineAnteil(zMit), 'Anteil mit Hirte');
    nahe(ohne.anteil, offlineAnteil(zOhne), 'Anteil ohne Hirte');
    nahe(mit.anteil, Math.min(mit.deckel, mit.grund * mit.hirteFaktor * mit.gaben), 'Anteil = Grund × Hirte × Gaben (gedeckelt)');
    nahe(mit.ohneHirte, ohne.anteil, '„ohne Hirte“ = Zustand ohne Hirte');
    nahe(mit.stunden, offlineMaxStunden(zMit), 'Höchstzeit mit Hirte');
    nahe(mit.stundenGrund + mit.stundenHirte, mit.stunden, 'Grund + Hirte = Höchstzeit');
    assert.equal(ohne.hirte.length, 0);
    assert.equal(ohne.stunden, REGELN.offlineMaxStunden);
    assert.equal(mit.stundenOhneHirte, REGELN.offlineMaxStunden);
    assert.equal(mit.deckel, an ? REGELN.offlineAnteilMaxGabenNeu : 1);
  }
  schalterSetzen({});
});

test('Prüfung „Offline halbiert“ steht in den Gaben und senkt den Anteil', () => {
  schalterSetzen({});
  const z = voll(true);
  const vorher = offlineInfo(z).anteil;
  z.lauf.pruefungen = ['offlineWenig'];
  const i = offlineInfo(z);
  assert.ok(i.anteil < vorher);
  assert.equal(i.pruefungen.length, 1);
  nahe(i.anteil, offlineAnteil(z), 'Anteil');
});

test('Durchlauf-Info: Prestiges, Dauer (0 ohne Startzeit), Fortschritt, deterministische Karten', () => {
  const z = neu();
  z.dauerhaft.prestige = 4;
  let i = durchlaufInfo(z, 1_000_000);
  assert.equal(i.prestiges, 4);
  assert.equal(i.dauerSek, 0);
  z.dauerhaft.zeiten.start = 1_000_000 - 90_000;
  i = durchlaufInfo(z, 1_000_000);
  assert.equal(i.dauerSek, 90);
  assert.equal(i.fortschritt.ziel, REGELN.prestigeAbStufe);
  assert.equal(i.karten, durchlaufInfo(z, 1_000_000).karten);
  assert.ok(i.segen > 0);
});
