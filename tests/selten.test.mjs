// Tests für 0.8.0-4: Eisentruhe, Seltenheit „Selten“, Maria. Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGELN } from '../js/inhalte/regeln.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { MITARBEITER, BESONDERE, ALLE_CHARAKTERE, charakterFuer, mitarbeiterFuer } from '../js/inhalte/mitarbeiter/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { TRUHEN } from '../js/inhalte/truhen.js';
import { aufPlatz } from '../js/logik/plaetze.js';
import { alleMinistriesFaktor } from '../js/logik/formeln.js';
import { neuerLauf, neuDauerhaft, ergaenzen, startMitarbeiter } from '../js/logik/speicher.js';
import { ertrag, alleFaktor, ertragGesamtProSekunde, spendenProSekunde, prestige, etwasVerbesserbar } from '../js/logik/spiel.js';
import { sammelbareKarten, zufallsKarten, truhenKarten, kartenStand, selteneKarte } from '../js/logik/karten.js';
import { truheFuer, truheKaufen, korbAbholen } from '../js/logik/truhen.js';
import * as TRUHEN_MODUL from '../js/inhalte/truhen.js';
import { saeen } from './hilfen.mjs';
saeen(); // fester Seed: Tests hängen nicht vom echten Zufall ab
const prestigeBereit = (z) => { z.lauf.ministries[z.lauf.plaetze[z.lauf.plaetze.length - 1]].stufe = REGELN.prestigeAbStufe; }; // ab 0.11.0

const FEST = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id);
const bibel = aufPlatz(MINISTRIES[0], 1);
const neu = () => {
  const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  startMitarbeiter(z.lauf, z.dauerhaft); // ab 0.16.0: neuer Spielstand = Mitarbeiter von Platz 1
  return z;
};
// Zufall mit fester Folge
const folge = (...werte) => { let i = 0; return () => werte[Math.min(i++, werte.length - 1)]; };

test('Maria: seltene Karte ohne Ministry, nicht unter den Mitarbeitern', () => {
  const maria = charakterFuer('maria');
  assert.equal(maria.seltenheit, 'selten');
  assert.equal(maria.ministry, null);
  assert.ok(BESONDERE.includes(maria));
  assert.ok(!MITARBEITER.includes(maria));
  assert.equal(ALLE_CHARAKTERE.length, MITARBEITER.length + BESONDERE.length);
  assert.ok(REGELN.seltenheiten.includes('selten'));
  for (const m of MINISTRIES) assert.notEqual(mitarbeiterFuer(m.id)?.id, 'maria');
});

test('Eisentruhe: Werte wie entschieden (30 Segen, 10 Karten, 5 % selten, 50 % Spenden, 20 Min.)', () => {
  const e = truheFuer('eisen');
  assert.deepEqual(e, { id: 'eisen', preisSegen: 30, karten: 10, spendenChance: 0.5, spendenMinuten: 20, selteneChance: 0.05, aufwertZu: 'bronze', aufwertChance: 0.05 });
  assert.equal(TRUHEN[0].id, 'holz', 'Holztruhe bleibt die erste');
  assert.equal(truheFuer('holz').selteneChance, undefined, 'Holztruhe hat keine seltenen Karten');
});

test('Maria-Faktor: Lv. 1 ×1,3, +0,1 pro Level, Lv. 10 ×2,2', () => {
  const w = charakterFuer('maria').alleMinistries;
  assert.equal(alleMinistriesFaktor(w, 1), 1.3);
  assert.equal(alleMinistriesFaktor(w, 2), 1.4);
  assert.equal(alleMinistriesFaktor(w, 10), 2.2);
  assert.equal(alleMinistriesFaktor(w, 0), 1);
});

test('Maria kommt nicht aus normalen Ziehungen (Holztruhe, Korb mit Pech, Prestige)', () => {
  const z = neu();
  z.dauerhaft.segen = 1000;
  assert.ok(!sammelbareKarten(z).some((k) => k.id === 'maria'));
  for (let i = 0; i < 50; i++) assert.ok(!zufallsKarten(z, 10).some((k) => k.id === 'maria'));
  truheKaufen(z, truheFuer('holz'), () => 0);
  korbAbholen(z, Date.now(), () => 0.5); // über der 1-%-Chance: keine seltene Karte
  assert.equal(z.dauerhaft.mitarbeiter.maria, undefined);
  z.lauf.spenden = 1e15;
  prestigeBereit(z);
  assert.ok(prestige(z, MINISTRIES, () => 0));
  assert.equal(z.dauerhaft.mitarbeiter.maria, undefined);
});

test('Eisentruhe: erste seltene Karte schaltet Maria frei (neu), weitere zählen fürs Level', () => {
  const z = neu();
  z.dauerhaft.segen = 30;
  const r = truheKaufen(z, truheFuer('eisen'), () => 0); // Zufall 0: jede Karte ist selten
  assert.equal(z.dauerhaft.segen, 0);
  assert.deepEqual(r.karten, [{ art: 'charakter', id: 'maria', anzahl: 10, neu: true }]);
  assert.deepEqual(z.dauerhaft.mitarbeiter.maria, { level: 1, anzahl: 9 });
  const s = kartenStand(z, 'charakter', 'maria');
  assert.equal(s.voll, true, '9 von 5 Karten: Level up möglich');
  assert.ok(!etwasVerbesserbar(z, MINISTRIES, ALLE_CHARAKTERE), 'ab 0.57.0: ohne Segen noch nicht');
  z.dauerhaft.segen = 2;
  assert.ok(etwasVerbesserbar(z, MINISTRIES, ALLE_CHARAKTERE));
});

test('Eisentruhe ohne Glück: nur gewöhnliche Karten', () => {
  const z = neu();
  const karten = truhenKarten(z, 10, 0.05, () => 0.5);
  assert.equal(karten.length, 10);
  assert.ok(karten.every((k) => k.id !== 'maria'));
});

test('Alle seltenen Karten auf höchstem Level: keine seltene Karte mehr, stattdessen gewöhnliche', () => {
  const z = neu();
  // ab 0.9.0-6 gibt es zwei seltene Karten (Maria, König David)
  for (const b of BESONDERE) z.dauerhaft.mitarbeiter[b.id] = { level: REGELN.mitarbeiterMaxLevel, anzahl: 0 };
  // ab 0.16.0 auch seltene Ministries
  for (const m of MINISTRIES.filter((x) => x.seltenheit !== 'gewoehnlich')) z.dauerhaft.karten[m.id] = { level: REGELN.ministryMaxLevel, frei: true, anzahl: 0 };
  assert.equal(selteneKarte(z, () => 0), null);
  const karten = truhenKarten(z, 5, 1, () => 0);
  assert.equal(karten.length, 5);
  assert.ok(karten.every((k) => !BESONDERE.some((b) => b.id === k.id)));
});

test('Maria wirkt auf alle Ministries (Einsammeln, Spenden pro Sekunde, Spenden in Truhen)', () => {
  const z = neu();
  z.lauf.ministries.bibel.automatisch = true;
  const vorher = ertrag(z, bibel);
  const gesamtVorher = ertragGesamtProSekunde(z, [bibel]);
  const sekVorher = spendenProSekunde(z, [bibel]).summe;
  z.dauerhaft.mitarbeiter.maria = { level: 1, anzahl: 0 };
  assert.equal(alleFaktor(z), 1.3);
  assert.ok(Math.abs(ertrag(z, bibel) - vorher * 1.3) < 1e-9);
  assert.ok(Math.abs(ertragGesamtProSekunde(z, [bibel]) - gesamtVorher * 1.3) < 1e-9);
  assert.ok(Math.abs(spendenProSekunde(z, [bibel]).summe - sekVorher * 1.3) < 1e-9);
  z.dauerhaft.mitarbeiter.maria.level = 3;
  assert.equal(alleFaktor(z), 1.5);
});

test('Spielstand: Maria bleibt nach Speichern/Laden und Prestige erhalten', () => {
  const z = neu();
  z.dauerhaft.mitarbeiter.maria = { level: 2, anzahl: 3 };
  const d = JSON.parse(JSON.stringify(z.dauerhaft));
  const l = JSON.parse(JSON.stringify(z.lauf));
  ergaenzen(l, d, MINISTRIES);
  assert.deepEqual(d.mitarbeiter.maria, { level: 2, anzahl: 3 });
  z.lauf.spenden = 1e15;
  prestigeBereit(z);
  assert.ok(prestige(z, MINISTRIES, () => 0.3));
  assert.equal(z.dauerhaft.mitarbeiter.maria.level, 2);
});

test('Kollekten-Korb (ab 0.9.0-7): 1 % je Karte auf eine seltene Karte, kleiner als die Eisentruhe', () => {
  const { KOLLEKTEN_KORB } = TRUHEN_MODUL;
  assert.equal(KOLLEKTEN_KORB.selteneChance, 0.01);
  assert.ok(KOLLEKTEN_KORB.selteneChance < truheFuer('eisen').selteneChance);
  // Glück bei der ersten Karte (0,005 < 1 %), dann normale Karten und Segen
  const z = neu();
  const r = korbAbholen(z, Date.now(), folge(0.005, 0, 0.5));
  const selten = r.karten.filter((k) => BESONDERE.some((b) => b.id === k.id));
  assert.equal(selten.length, 1, 'genau eine seltene Karte');
  assert.equal(selten[0].neu, true, 'erste Karte schaltet den Charakter frei');
  assert.equal(r.karten.reduce((s, k) => s + k.anzahl, 0), 5);
  // Pech (0,5 > 1 %): nur normale Karten
  const z2 = neu();
  const r2 = korbAbholen(z2, Date.now(), () => 0.5);
  assert.ok(!r2.karten.some((k) => BESONDERE.some((b) => b.id === k.id)));
});
