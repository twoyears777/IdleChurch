// Tests für 0.62.0: Aaron und Mirjam, Geschwister-Bonus Mose/Aaron/Mirjam. Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGELN } from '../js/inhalte/regeln.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { charakterFuer, BESONDERE } from '../js/inhalte/mitarbeiter/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { neuerLauf, neuDauerhaft, ergaenzen, startMitarbeiter } from '../js/logik/speicher.js';
import { geschwindigkeitBonusFaktor } from '../js/logik/spiel.js';
import { zeitSegenRest, zeitSegenPruefen, zeitSegenWert } from '../js/logik/zeitsegen.js';
import { familieKomplett, familienFaktor, familieVon } from '../js/logik/familie.js';
import { MOSE, mannaEinsammeln, mannaWerte } from '../js/logik/mose.js';
import { karteDerStufe } from '../js/logik/karten.js';
import { DORFRAND } from '../design/dorfrand.js';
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
const aaron = charakterFuer('aaron'), mirjam = charakterFuer('mirjam'), david = charakterFuer('david'), abel = charakterFuer('abel');
const T0 = 1_000_000_000_000;
const proStunde = (c, lv) => zeitSegenWert(c, lv).segen / (zeitSegenWert(c, lv).sek / 3600);

test('Aaron und Mirjam: Seltenheit, ohne Ministry, in den Töpfen, am Dorfrand, mit Fähigkeits-Namen', () => {
  assert.equal(aaron.seltenheit, 'sehrSelten');
  assert.equal(mirjam.seltenheit, 'selten');
  for (const c of [aaron, mirjam]) {
    assert.ok(BESONDERE.includes(c));
    assert.equal(c.ministry, null);
    assert.ok(karteDerStufe(c.seltenheit).some((k) => k.id === c.id), c.id);
    assert.ok(DORFRAND.figuren.some((f) => f.id === c.id), c.id);
    assert.ok(TEXTE.faehigkeiten[c.id], c.id);
  }
  assert.equal(aaron.zeitSegen.length, REGELN.mitarbeiterMaxLevel);
});

test('Balancing Aaron: steigt mit dem Level, zwischen David und Abel', () => {
  for (let lv = 1; lv <= REGELN.mitarbeiterMaxLevel; lv++) {
    if (lv > 1) assert.ok(proStunde(aaron, lv) >= proStunde(aaron, lv - 1), `steigt Lv. ${lv}`);
  }
  const lv = REGELN.mitarbeiterMaxLevel;
  assert.ok(proStunde(aaron, lv) >= proStunde(david, lv) && proStunde(aaron, lv) <= proStunde(abel, lv));
});

test('Mirjam: alle Ministries schneller, schwächer als Ester', () => {
  const z = neu();
  const ohne = geschwindigkeitBonusFaktor(z, FEST[0]);
  geben(z, 'mirjam', 1);
  assert.ok(Math.abs(geschwindigkeitBonusFaktor(z, FEST[0]) / ohne - 1.5) < 1e-9);
  const ester = charakterFuer('ester').alleGeschwindigkeit;
  assert.ok(mirjam.alleGeschwindigkeit.start < ester.start && mirjam.alleGeschwindigkeit.proLevel <= ester.proLevel);
});

test('Geschwister-Bonus: nur mit Mose, Aaron und Mirjam zusammen; Erzväter-Bonus bleibt getrennt', () => {
  const z = neu();
  geben(z, 'aaron', 1); geben(z, 'mirjam', 1);
  assert.equal(familieVon('aaron').id, 'geschwister');
  assert.ok(!familieKomplett(z, 'geschwister'));
  assert.equal(familienFaktor(z, 'aaron'), 1);
  const tempoOhne = geschwindigkeitBonusFaktor(z, FEST[0]);
  geben(z, 'mose', 1);
  assert.ok(familieKomplett(z, 'geschwister'));
  assert.ok(!familieKomplett(z, 'erzvaeter'));
  assert.equal(familienFaktor(z, 'abraham'), 1);
  const f = familieVon('mose').faktor;
  // Aaron: Wartezeit ÷ Faktor
  zeitSegenPruefen(z, T0);
  assert.ok(Math.abs(zeitSegenRest(z, aaron, T0) - zeitSegenWert(aaron, 1).sek / f) < 1e-6);
  // Mirjam: Tempo × Faktor
  assert.ok(Math.abs(geschwindigkeitBonusFaktor(z, FEST[0]) - tempoOhne * f) < 1e-9);
  // Mose: Manna-Mengen × Faktor
  assert.ok(mannaWerte(1, MOSE, f).segen[1] > mannaWerte(1).segen[1]);
  const morgens = new Date(2026, 11, 8, 8, 0, 0).getTime();
  const r = mannaEinsammeln(z, morgens, () => 0); // Segen-Paket, kleinster Wert
  assert.ok(r.segen >= mannaWerte(1, MOSE, f).segen[0]);
  // einer nicht gewählt → kein Bonus
  z.lauf.charaktere = ['mose', 'aaron'];
  assert.ok(!familieKomplett(z, 'geschwister'));
  assert.equal(familienFaktor(z, 'aaron'), 1);
});
