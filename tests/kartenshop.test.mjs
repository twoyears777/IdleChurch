// Tests für 0.25.0: Karten-Shop (Karten ab Selten einzeln für Segen, neues Angebot alle 4 h). Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { charakterFuer } from '../js/inhalte/mitarbeiter/index.js';
import { KARTENSHOP } from '../js/inhalte/kartenshop.js';
import { neuerLauf, neuDauerhaft, ergaenzen, startMitarbeiter } from '../js/logik/speicher.js';
import { kartenshopBlock, kartenshopNaechster, kartenshopRestSek, kartenshopWuerfeln, kartenshopSichern, kartenshopAngebot, kartenshopKaufen, kartenshopErgaenzen } from '../js/logik/kartenshop.js';
import { kartenStand } from '../js/logik/karten.js';
import { REGELN } from '../js/inhalte/regeln.js';

const FEST = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id);
const neu = () => {
  const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  startMitarbeiter(z.lauf, z.dauerhaft);
  return z;
};
const folge = (...werte) => { let i = 0; return () => werte[Math.min(i++, werte.length - 1)]; };
// Gerätezeit: 10:30 Uhr → Block 8:00, nächster 12:00
const um = (h, m = 0, tag = 10) => new Date(2027, 1, tag, h, m, 0, 0).getTime(); // Februar, außerhalb des Weihnachts-Events

test('Werte: Preise fest (Lukas), Chancen ergeben 100 %, 3 Felder, alle 4 h', () => {
  const s = KARTENSHOP.stufen;
  assert.equal(s.selten.preisSegen, 30);
  assert.equal(s.sehrSelten.preisSegen, 150);
  assert.equal(s.ultraSelten.preisSegen, 300);
  assert.ok(Math.abs(s.selten.chance + s.sehrSelten.chance + s.ultraSelten.chance + s.episch.chance - 1) < 1e-9); // episch ab 0.32.0
  assert.equal(KARTENSHOP.felder, 3);
  assert.equal(KARTENSHOP.abstandStunden, 4);
});

test('Zeitblöcke zu festen Uhrzeiten (0, 4, 8, 12, 16, 20 Uhr)', () => {
  assert.equal(kartenshopBlock(um(10, 30)), um(8));
  assert.equal(kartenshopBlock(um(0, 0)), um(0));
  assert.equal(kartenshopBlock(um(23, 59)), um(20));
  assert.equal(kartenshopNaechster(um(10, 30)), um(12));
  assert.equal(kartenshopNaechster(um(22)), um(0, 0, 11));
  assert.equal(kartenshopRestSek(um(10, 30)), 90 * 60);
});

test('Würfeln: 3 verschiedene Karten ab Selten, Seltenheit nach Chance, Anzahl in der Spanne', () => {
  const z = neu();
  for (let n = 0; n < 200; n++) {
    const a = kartenshopWuerfeln(z, um(10), zufall);
    assert.equal(a.felder.length, 3);
    const ids = a.felder.map((f) => `${f.art}:${f.id}`);
    assert.equal(new Set(ids).size, 3, 'drei verschiedene');
    for (const f of a.felder) {
      assert.ok(['selten', 'sehrSelten', 'ultraSelten', 'episch'].includes(f.stufe)); // episch ab 0.32.0
      const c = f.art === 'charakter' ? charakterFuer(f.id) : MINISTRIES.find((m) => m.id === f.id);
      assert.equal(c.seltenheit, f.stufe);
      assert.ok(!c.event, 'Event-Charaktere nur während des Events');
      const w = KARTENSHOP.stufen[f.stufe];
      assert.ok(f.rest >= w.min && f.rest <= w.max);
    }
  }
  // feste Folge: 0,9 → Sehr Selten; 0,99 → Ultra Selten; 0,1 → Selten
  const a = kartenshopWuerfeln(z, um(10), folge(0.9, 0, 0, 0.99, 0, 0, 0.1, 0, 0));
  assert.deepEqual(a.felder.map((f) => f.stufe), ['sehrSelten', 'ultraSelten', 'selten']);
  assert.deepEqual(a.felder.map((f) => f.rest), [1, 1, 3]);
});

test('Event-Charaktere (Josef, Gabriel) nur während des Events (imTopf wie bei Truhen)', (t) => {
  const z = neu();
  const imEvent = new Date('2026-12-20T10:00:00+01:00').getTime();
  t.mock.method(Date, 'now', () => imEvent); // die Ziehung fragt die aktuelle Zeit ab; der Test soll nicht vom Datum abhängen
  let gesehen = false;
  for (let n = 0; n < 400 && !gesehen; n++) {
    gesehen = kartenshopWuerfeln(z, imEvent, zufall).felder.some((f) => f.art === 'charakter' && charakterFuer(f.id).event);
  }
  assert.ok(gesehen, 'im Event-Zeitraum kommen Event-Charaktere vor');
  // Angebot aus dem Event, nach dem Event angezeigt: Event-Feld ist leer
  z.dauerhaft.kartenshop = { block: kartenshopBlock(imEvent), felder: [{ art: 'charakter', id: 'josef', stufe: 'selten', rest: 3 }, null, null] };
  assert.ok(kartenshopAngebot(z, imEvent)[0]);
  assert.equal(kartenshopAngebot(z, um(10))[0], null);
});

test('Angebot bleibt im Zeitblock gleich, wechselt nach 4 h', () => {
  const z = neu();
  assert.equal(z.dauerhaft.kartenshop, null);
  assert.equal(kartenshopSichern(z, um(8, 5)), true);
  const erstes = JSON.stringify(z.dauerhaft.kartenshop);
  assert.equal(kartenshopSichern(z, um(11, 59)), false, 'gleicher Block: nichts neu');
  assert.equal(JSON.stringify(z.dauerhaft.kartenshop), erstes);
  assert.equal(kartenshopSichern(z, um(12, 0), folge(0.1, 0, 0, 0.1, 0.5, 0, 0.1, 0.99, 0.99)), true, 'neuer Block');
  assert.equal(z.dauerhaft.kartenshop.block, um(12));
  // Uhr zurückgestellt: kein neues Angebot
  assert.equal(kartenshopSichern(z, um(4)), false);
  assert.equal(z.dauerhaft.kartenshop.block, um(12));
});

test('Kauf: 1 Karte, Segen weg, Anzahl zählt runter, ausverkauft = leer', () => {
  const z = neu();
  kartenshopSichern(z, um(9), folge(0.1, 0, 0)); // alle drei Selten, je 3 Stück
  const f = z.dauerhaft.kartenshop.felder[0];
  assert.equal(f.rest, 3);
  z.dauerhaft.segen = 100;
  const r = kartenshopKaufen(z, 0, um(9, 1));
  assert.ok(r);
  assert.equal(r.preis, 30);
  assert.equal(z.dauerhaft.segen, 70);
  assert.equal(z.dauerhaft.kartenshop.felder[0].rest, 2);
  assert.equal(r.karten.length, 1);
  assert.equal(r.karten[0].id, f.id);
  assert.equal(r.karten[0].neu, true, 'erste Karte schaltet frei');
  assert.ok(kartenStand(z, f.art, f.id), 'gutgeschrieben');
  // zweite Karte zählt fürs Level
  const vorher = kartenStand(z, f.art, f.id).anzahl;
  assert.ok(kartenshopKaufen(z, 0, um(9, 2)));
  assert.equal(kartenStand(z, f.art, f.id).anzahl, vorher + 1);
  assert.ok(kartenshopKaufen(z, 0, um(9, 3)));
  assert.equal(z.dauerhaft.segen, 10);
  assert.equal(z.dauerhaft.kartenshop.felder[0].rest, 0);
  assert.equal(kartenshopAngebot(z, um(9, 4))[0], null, 'ausverkauft → leeres Feld');
  assert.equal(kartenshopKaufen(z, 0, um(9, 4)), null);
  // zu wenig Segen
  assert.equal(kartenshopAngebot(z, um(9, 4))[1].kann, false);
  assert.equal(kartenshopKaufen(z, 1, um(9, 4)), null);
  assert.equal(z.dauerhaft.segen, 10);
});

test('Kauf nach Blockwechsel würfelt erst neu und kauft nichts', () => {
  const z = neu();
  kartenshopSichern(z, um(9), folge(0.1, 0, 0));
  z.dauerhaft.segen = 1000;
  assert.equal(kartenshopKaufen(z, 0, um(13)), null);
  assert.equal(z.dauerhaft.segen, 1000);
  assert.equal(z.dauerhaft.kartenshop.block, um(12));
});

test('Karten auf dem höchsten Level kommen nicht ins Angebot', () => {
  const z = neu();
  z.dauerhaft.mitarbeiter.maria = { level: REGELN.mitarbeiterMaxLevel, anzahl: 0 };
  assert.ok(kartenStand(z, 'charakter', 'maria').hoechstes);
  for (let n = 0; n < 200; n++) {
    assert.ok(!kartenshopWuerfeln(z, um(10), zufall).felder.some((f) => f?.id === 'maria'));
  }
});

test('Alter Spielstand ohne Karten-Shop lädt; kaputter Eintrag wird repariert', () => {
  const z = neu();
  delete z.dauerhaft.kartenshop;
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  assert.equal(z.dauerhaft.kartenshop, null);
  assert.equal(kartenshopSichern(z, um(10)), true);
  const d = { kartenshop: { block: 'x', felder: 3 } };
  kartenshopErgaenzen(d);
  assert.equal(d.kartenshop, null);
  const d2 = { kartenshop: { block: 5, felder: [{ art: 'charakter', id: 'maria', stufe: 'selten', rest: '2' }, 'quatsch', null] } };
  kartenshopErgaenzen(d2);
  assert.deepEqual(d2.kartenshop.felder, [{ art: 'charakter', id: 'maria', stufe: 'selten', rest: 2 }, null, null]);
  // durch JSON (wie localStorage) bleibt das Angebot gleich
  const kopie = JSON.parse(JSON.stringify(z.dauerhaft));
  kartenshopErgaenzen(kopie);
  assert.deepEqual(kopie.kartenshop, z.dauerhaft.kartenshop);
});

// ---------- 0.33.0: Reroll (Segen, Preis ×2 je Reroll, Reset um Mitternacht) ----------
import { kartenshopRerollen, kartenshopRerollPreis, kartenshopRerollAnzahl, kartenshopTag } from '../js/logik/kartenshop.js';
import { saeen } from './hilfen.mjs';
const zufall = saeen(); // fester Seed: Tests hängen nicht vom echten Zufall ab

const mitAngebot = (jetzt, segen) => {
  const z = neu();
  z.dauerhaft.segen = segen;
  kartenshopSichern(z, jetzt);
  return z;
};

test('Reroll: Werte 25 Segen, Faktor 2', () => {
  assert.deepEqual(KARTENSHOP.reroll, { startSegen: 25, faktor: 2 });
});

test('Reroll: Preisfolge 25 / 50 / 100 / 200, zieht Segen ab', () => {
  const z = mitAngebot(um(10), 1000);
  const preise = [];
  for (let n = 0; n < 4; n++) {
    preise.push(kartenshopRerollPreis(z, um(10)));
    assert.equal(kartenshopRerollen(z, um(10))?.preis, preise[n]);
  }
  assert.deepEqual(preise, [25, 50, 100, 200]);
  assert.equal(z.dauerhaft.segen, 1000 - 375);
  assert.equal(kartenshopRerollAnzahl(z, um(10)), 4);
});

test('Reroll: würfelt alle 3 Felder neu (auch gekaufte/leere), Zeitblock und nächster Termin bleiben', () => {
  const z = mitAngebot(um(10), 1000);
  const block = z.dauerhaft.kartenshop.block;
  z.dauerhaft.kartenshop.felder[0].rest = 0; // schon ausverkauft
  z.dauerhaft.kartenshop.felder[1] = null;
  assert.ok(kartenshopRerollen(z, um(10, 30)));
  const a = z.dauerhaft.kartenshop;
  assert.equal(a.block, block);
  assert.equal(a.felder.length, 3);
  assert.ok(a.felder.every((f) => f && f.rest > 0));
  assert.equal(kartenshopNaechster(um(10, 30)), um(12));
  assert.equal(kartenshopSichern(z, um(11, 59)), false); // kein neues Angebot vor 12 Uhr
});

test('Reroll: zu wenig Segen → nichts passiert; genau der Preis reicht', () => {
  const z = mitAngebot(um(10), 24);
  const vorher = JSON.stringify(z.dauerhaft.kartenshop);
  assert.equal(kartenshopRerollen(z, um(10)), null);
  assert.equal(z.dauerhaft.segen, 24);
  assert.equal(JSON.stringify(z.dauerhaft.kartenshop), vorher);
  assert.equal(kartenshopRerollAnzahl(z, um(10)), 0);
  z.dauerhaft.segen = 25;
  assert.ok(kartenshopRerollen(z, um(10)));
  assert.equal(z.dauerhaft.segen, 0);
  assert.equal(kartenshopRerollen(z, um(10)), null); // nächster kostet 50
});

test('Reroll: das reguläre Angebot alle 4 h setzt den Preis nicht zurück, Mitternacht schon', () => {
  const z = mitAngebot(um(10), 1000);
  kartenshopRerollen(z, um(10));
  kartenshopRerollen(z, um(11));
  assert.equal(kartenshopRerollPreis(z, um(11)), 100);
  assert.ok(kartenshopSichern(z, um(12))); // neuer Zeitblock
  assert.equal(kartenshopRerollPreis(z, um(12)), 100);
  assert.equal(kartenshopRerollPreis(z, um(23, 59)), 100);
  assert.equal(kartenshopRerollPreis(z, um(0, 0, 11)), 25); // 0 Uhr am nächsten Tag
  assert.equal(kartenshopRerollAnzahl(z, um(0, 0, 11)), 0);
  assert.equal(kartenshopTag(um(23, 59)), '2027-02-10');
  assert.equal(kartenshopTag(um(0, 0, 11)), '2027-02-11');
  kartenshopSichern(z, um(0, 0, 11));
  assert.ok(kartenshopRerollen(z, um(0, 5, 11)));
  assert.equal(z.dauerhaft.segen, 1000 - 25 - 50 - 25);
  assert.equal(kartenshopRerollPreis(z, um(0, 5, 11)), 50);
});

test('Reroll: Wechsel des Zeitblocks beim Tippen zeigt erst das neue Angebot (kein Abzug)', () => {
  const z = mitAngebot(um(10), 1000);
  assert.equal(kartenshopRerollen(z, um(12, 1)), null);
  assert.equal(z.dauerhaft.segen, 1000);
  assert.equal(z.dauerhaft.kartenshop.block, um(12));
});

test('Reroll: Uhr zurückgestellt spart keinen Preis', () => {
  const z = mitAngebot(um(10, 0, 11), 1000);
  kartenshopRerollen(z, um(10, 0, 11));
  assert.equal(kartenshopRerollPreis(z, um(10, 0, 10)), 50); // gestern: Zähler bleibt
  assert.equal(kartenshopRerollen(z, um(10, 0, 10))?.preis, 50);
  assert.deepEqual(z.dauerhaft.kartenshopReroll, { tag: '2027-02-11', anzahl: 2 });
});

test('Reroll: Prestige setzt den Tageszähler nicht zurück', () => {
  const z = mitAngebot(um(10), 1000);
  kartenshopRerollen(z, um(10));
  const r = { ...z.dauerhaft.kartenshopReroll };
  z.lauf = neuerLauf(MINISTRIES, FEST); // neuer Durchlauf wie nach dem Prestige
  assert.deepEqual(z.dauerhaft.kartenshopReroll, r);
  assert.equal(kartenshopRerollPreis(z, um(10)), 50);
});

test('Reroll: Spielstand lesbar (alt ohne Eintrag, kaputt, gültig)', () => {
  const alt = neuDauerhaft(MINISTRIES);
  kartenshopErgaenzen(alt);
  assert.equal(alt.kartenshopReroll, null);
  for (const kaputt of ['x', 5, { tag: 'gestern', anzahl: 3 }, { tag: '2027-02-10', anzahl: -2 }, { tag: '2027-02-10', anzahl: 'a' }, []]) {
    const d = neuDauerhaft(MINISTRIES); d.kartenshopReroll = kaputt; kartenshopErgaenzen(d);
    assert.equal(d.kartenshopReroll, null, JSON.stringify(kaputt));
  }
  const d = neuDauerhaft(MINISTRIES); d.kartenshopReroll = { tag: '2027-02-10', anzahl: 3.7 }; kartenshopErgaenzen(d);
  assert.deepEqual(d.kartenshopReroll, { tag: '2027-02-10', anzahl: 3 });
  const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: d };
  assert.equal(kartenshopRerollPreis(z, um(10)), 200);
});
