// ab 1.12.0: Jünger-Rätsel der Jüngerschaftsschule (js/logik/raetsel.js)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { RAETSEL } from '../js/inhalte/raetsel.js';
import { neuDauerhaft, neuerLauf, ergaenzen } from '../js/logik/speicher.js';
import { schalterSetzen } from '../js/logik/schalter.js';
import { aktiveGaben, spendenWirkung } from '../js/logik/pruefungen.js';
import { sammelbareKarten, kartenStand } from '../js/logik/karten.js';
import {
  stufeFuer, stufeErfuellt, raetselFuerLevel, raetselBisLevel, levelAusGeloest, groesseFuer, raetselStand, logischLoesen, raetselErzeugen,
  aktuellesRaetsel, feldTippen, raetselLeeren, raetselPruefen, raetselAbschliessen, raetselErgaenzen,
} from '../js/logik/raetsel.js';

const FEST = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id);
const neu = () => {
  const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  return z;
};

// Alle Lösungen zählen (Backtracking, bricht bei 2 ab)
function loesungen(n, bereiche) {
  let zahl = 0;
  const spalte = new Array(n).fill(false), bereich = new Set(), zeile = [];
  (function weiter(r) {
    if (zahl > 1) return;
    if (r === n) { zahl++; return; }
    for (let c = 0; c < n; c++) {
      const b = bereiche[r * n + c];
      if (spalte[c] || bereich.has(b) || (r > 0 && Math.abs(zeile[r - 1] - c) <= 1)) continue;
      spalte[c] = true; bereich.add(b); zeile[r] = c;
      weiter(r + 1);
      spalte[c] = false; bereich.delete(b);
    }
  })(0);
  return zahl;
}

test('Rätsel je Level: Lv.2 braucht 3, dann +1; Lv.30 = 31, zusammen 494', () => {
  assert.equal(raetselFuerLevel(1), 3, 'Lv.1 → 2');
  assert.equal(raetselFuerLevel(29), 31, 'Lv.29 → 30');
  assert.equal(raetselBisLevel(30), RAETSEL.freischaltenAb + 493);
  assert.equal(levelAusGeloest(0), 0);
  assert.equal(levelAusGeloest(1), 1);
  assert.equal(levelAusGeloest(3), 1);
  assert.equal(levelAusGeloest(4), 2);
  assert.equal(levelAusGeloest(raetselBisLevel(30) + 999), 30);
});

test('Brettgröße (ab 1.12.3): 5×5, 6×6 ab 4, 7×7 ab 9, 8×8 ab 15, 9×9 ab 22', () => {
  assert.deepEqual([0, 1, 3, 4, 8, 9, 14, 15, 21, 22, 30].map(groesseFuer), [5, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9]);
});

test('Erzeugte Rätsel: genau eine Lösung, ohne Raten lösbar, gleiche Saat = gleiches Rätsel', () => {
  for (const n of [5, 6, 7, 8, 9]) {
    for (let saat = 1; saat <= 12; saat++) {
      const r = raetselErzeugen(n, saat * 7919);
      assert.equal(r.bereiche.length, n * n);
      assert.equal(new Set(r.bereiche).size, n, `${n}×${n}: genau n Bereiche`);
      assert.equal(loesungen(n, r.bereiche), 1, `${n}×${n} Saat ${saat}: eindeutig`);
      assert.ok(logischLoesen(n, r.bereiche), `${n}×${n} Saat ${saat}: logisch lösbar`);
      assert.equal(raetselPruefen({ n, bereiche: r.bereiche, felder: r.bereiche.map((_, i) => (r.loesung.includes(i) ? 2 : 0)) }).geloest, true);
    }
    assert.deepEqual(raetselErzeugen(n, 4242).bereiche, raetselErzeugen(n, 4242).bereiche);
  }
});

test('Prüfen: Nachbarn (auch schräg) und gleiche Zeile sind Konflikt', () => {
  const r = aktuellesRaetsel(neu());
  const f = new Array(25).fill(0);
  f[0] = 2; f[6] = 2;
  assert.deepEqual([...raetselPruefen({ ...r, felder: f }).konflikt].sort(), [0, 6]);
  f[6] = 0; f[3] = 2;
  assert.ok(raetselPruefen({ ...r, felder: f }).konflikt.has(3));
});

test('Tippen, Leeren, Lösen: zählt, schaltet frei, neues Rätsel, Karte folgt', () => {
  const z = neu();
  assert.equal(z.dauerhaft.karten.juengerschule.frei, false);
  feldTippen(z, 0); assert.equal(aktuellesRaetsel(z).felder[0], 1);
  feldTippen(z, 0); assert.equal(aktuellesRaetsel(z).felder[0], 2);
  feldTippen(z, 0); assert.equal(aktuellesRaetsel(z).felder[0], 0);
  feldTippen(z, 3, 1); raetselLeeren(z);
  assert.ok(aktuellesRaetsel(z).felder.every((w) => w === 0));
  assert.equal(raetselAbschliessen(z), null, 'ungelöst zählt nicht');

  const loesen = () => {
    const r = aktuellesRaetsel(z);
    r.loesung.forEach((i) => feldTippen(z, i, 2));
    return raetselAbschliessen(z, () => 0.5 + z.dauerhaft.raetsel.geloest / 1000);
  };
  const e1 = loesen();
  assert.deepEqual([e1.level, e1.freigeschaltet], [1, true]);
  assert.equal(z.dauerhaft.karten.juengerschule.frei, true);
  assert.equal(z.dauerhaft.raetsel.felder, '');
  loesen(); loesen();
  const e4 = loesen();
  assert.deepEqual([e4.level, e4.neuesLevel], [2, true]);
  assert.equal(z.dauerhaft.karten.juengerschule.level, 2);
  const s = raetselStand(z);
  assert.deepEqual([s.geloest, s.level, s.imLevel, s.noetig], [4, 2, 0, 4]);
});

test('Jüngerschaftsschule: nicht als Karte sammelbar, Stand kommt aus den Rätseln', () => {
  const z = neu();
  assert.ok(!sammelbareKarten(z).some((m) => m.id === 'juengerschule'));
  assert.equal(kartenStand(z, 'ministry', 'juengerschule').raetsel, true);
});

test('Speichern/Laden behält den Rätsel-Stand, kaputte Werte werden repariert', () => {
  const z = neu();
  z.dauerhaft.raetsel = { geloest: 10, saat: 77, felder: '0120' };
  const roh = JSON.parse(JSON.stringify(z));
  ergaenzen(roh.lauf, roh.dauerhaft, MINISTRIES);
  assert.deepEqual(roh.dauerhaft.raetsel, { geloest: 10, saat: 77, felder: '0120', stufe: 0 });
  assert.equal(roh.dauerhaft.karten.juengerschule.level, levelAusGeloest(10));
  roh.dauerhaft.raetsel = { geloest: -5, saat: 'x', felder: 'abc' };
  ergaenzen(roh.lauf, roh.dauerhaft, MINISTRIES);
  assert.equal(roh.dauerhaft.raetsel.geloest, 0);
  assert.equal(roh.dauerhaft.raetsel.felder, '');
  assert.ok(Number.isFinite(roh.dauerhaft.raetsel.saat));
});

test('Gabe wirkt nur mit Schalter und gebautem Ministry: Spenden ×1,5 auf Lv.1', () => {
  const z = neu();
  z.lauf.plaetze = ['juengerschule'];
  z.lauf.ministries.juengerschule = { ...(z.lauf.ministries.juengerschule || {}), stufe: 1 };
  z.dauerhaft.karten.juengerschule.level = 1;
  schalterSetzen({ juengerschule: false });
  assert.equal(aktiveGaben(z).length, 0);
  schalterSetzen({ juengerschule: true });
  assert.equal(spendenWirkung(z), 1.5);
  z.dauerhaft.karten.juengerschule.level = 30;
  assert.ok(Math.abs(spendenWirkung(z) - 2.38) < 1e-9);
  schalterSetzen({});
});

test('Speichern (ab 1.12.3): Feld-Stand eines 9×9-Bretts bleibt erhalten', () => {
  const d = { raetsel: { geloest: raetselBisLevel(22), saat: 5, felder: '0'.repeat(80) + '2' }, karten: {} };
  raetselErgaenzen(d);
  assert.equal(d.raetsel.felder.length, 81);
  assert.equal(groesseFuer(levelAusGeloest(d.raetsel.geloest)), 9);
});

// ab 1.14.0: Schwierigkeitsstufen
test('Stufen: Level → Stufe, alte Stände (ohne stufe) behalten ihr Brett', () => {
  assert.equal(stufeFuer(0), 0); assert.equal(stufeFuer(3), 0); assert.equal(stufeFuer(4), 1);
  assert.equal(stufeFuer(9), 2); assert.equal(stufeFuer(15), 3); assert.equal(stufeFuer(22), 4); assert.equal(stufeFuer(30), 4);
  // Stufe 0 = genau der Erzeuger von vorher (gleiche Saat → gleiches Brett wie ohne Stufe)
  assert.deepEqual(raetselErzeugen(7, 999, 0).bereiche, raetselErzeugen(7, 999).bereiche);
  const z = neu();
  z.dauerhaft.raetsel = { geloest: 60, saat: 31337, felder: '' };
  const roh = JSON.parse(JSON.stringify(z));
  ergaenzen(roh.lauf, roh.dauerhaft, MINISTRIES);
  assert.equal(roh.dauerhaft.raetsel.stufe, 0);
  assert.deepEqual(aktuellesRaetsel(roh).bereiche, raetselErzeugen(7, 31337, 0).bereiche);
});

test('Stufen: Rätsel sind eindeutig ohne Raten lösbar und erfüllen meist die Stufe', () => {
  for (const [n, st] of [[6, 1], [7, 2], [8, 3]]) {
    let erfuellt = 0;
    for (let saat = 1; saat <= 8; saat++) {
      const r = raetselErzeugen(n, saat * 7919, st);
      assert.equal(r.stufe, st);
      const l = logischLoesen(n, r.bereiche, st === 4);
      assert.ok(l.geloest, `${n}×${n} Stufe ${st} Saat ${saat}: lösbar`);
      assert.ok(r.loesung.every((i) => l.juenger[i]), 'Löser findet genau die Lösung');
      const p = raetselPruefen({ ...r, felder: r.loesung.reduce((f, i) => { f[i] = 2; return f; }, new Array(n * n).fill(0)) });
      assert.ok(p.geloest);
      if (stufeErfuellt(r.zaehler, st)) erfuellt++;
    }
    assert.ok(erfuellt >= 6, `${n}×${n} Stufe ${st}: ${erfuellt}/8 erfüllt`);
  }
});

test('Stufe 4 (9×9): mit „zwei Schritte voraus“ lösbar und härter als Stufe 0', () => {
  let haerter = 0;
  for (let saat = 1; saat <= 3; saat++) {
    const r = raetselErzeugen(9, saat * 104729, 4);
    const l = logischLoesen(9, r.bereiche, true);
    assert.ok(l.geloest && r.loesung.every((i) => l.juenger[i]));
    const a = raetselErzeugen(9, saat * 104729, 0).zaehler;
    const h = (z) => z.schubfach + 2 * z.voraus + 4 * z.tief;
    if (h(r.zaehler) > h(a)) haerter++;
  }
  assert.ok(haerter >= 2);
});

test('Gelöst → nächstes Rätsel bekommt die Stufe des neuen Levels', () => {
  const z = neu();
  z.dauerhaft.raetsel = { geloest: 12, saat: 5, felder: '', stufe: 0 }; // 13 gelöst = Lv. 4
  raetselErgaenzen(z.dauerhaft);
  const r = aktuellesRaetsel(z);
  r.loesung.forEach((i) => feldTippen(z, i, 2));
  const e = raetselAbschliessen(z, () => 0.5);
  assert.equal(e.level, 4);
  assert.equal(z.dauerhaft.raetsel.stufe, 1);
  assert.equal(aktuellesRaetsel(z).stufe, 1);
});
