// Tests für 0.19.0: Schwierigkeit pro Prestige (Kosten pro Platz nach der Kartenstärke). Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGELN } from '../js/inhalte/regeln.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { neuerLauf, neuDauerhaft, ergaenzen, startMitarbeiter } from '../js/logik/speicher.js';
import { prestige, kartenStaerke, kostenFaktoren, bauen, stufenKaufen, karteAufsteigen } from '../js/logik/spiel.js';
import { kostenFaktor, preis } from '../js/logik/formeln.js';
import { aktiveMinistries } from '../js/logik/plaetze.js';
import { mitarbeiterFuer } from '../js/inhalte/mitarbeiter/index.js';

const FEST = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id);
const neu = () => {
  const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  startMitarbeiter(z.lauf, z.dauerhaft);
  return z;
};
const prestigeBereit = (z) => { z.lauf.ministries[z.lauf.plaetze[z.lauf.plaetze.length - 1]].stufe = REGELN.prestigeAbStufe; };
const nah = (a, b) => Math.abs(a - b) / b < 1e-9;

test('Regel: Hochzahl (ab 0.33.0: 1); Kostenfaktor = Stärke^Hochzahl, nie unter 1', () => {
  assert.equal(REGELN.kostenStaerkeHochzahl, 1);
  assert.equal(kostenFaktor(1), 1);
  assert.equal(kostenFaktor(0.5), 1);
  assert.equal(kostenFaktor(NaN), 1);
  assert.ok(nah(kostenFaktor(1000), 1000 ** REGELN.kostenStaerkeHochzahl));
});

test('Neuer Spielstand: alle Plätze Kostenfaktor 1, Preise wie in plaetze.js (ab 0.33.0 × Rabatt des ersten Durchlaufs)', () => {
  const z = neu();
  assert.deepEqual(z.lauf.kosten, [1, 1, 1, 1, 1, 1, 1]);
  const M = aktiveMinistries(z);
  M.forEach((m, i) => {
    assert.equal(m.basisKosten, PLAETZE[i].basisKosten * REGELN.ersterLaufKostenFaktor);
    assert.equal(m.freischaltKosten, PLAETZE[i].freischaltKosten * REGELN.ersterLaufKostenFaktor);
    assert.equal(m.automatisierenKosten, PLAETZE[i].automatisierenKosten * REGELN.ersterLaufKostenFaktor);
  });
});

test('Kartenstärke: Ministry-Karte und Charakter (Ertrag × Geschwindigkeit) multiplizieren sich', () => {
  const z = neu();
  const m = MINISTRIES.find((x) => x.id === 'bibel');
  const ma = mitarbeiterFuer('bibel');
  z.dauerhaft.karten.bibel.level = 3;   // ab 0.35.1: Karten-Level zählt nicht mehr (nur die Gabe, nicht in der Kartenstärke)
  z.dauerhaft.mitarbeiter[ma.id] = { level: 2, anzahl: 0 }; // ×1,3 × 2 = ×2,6
  assert.ok(nah(kartenStaerke(z, m), 2.6));
});

test('Prestige: jeder Platz bekommt den Kostenfaktor seines Ministrys, Preise steigen entsprechend', () => {
  const z = neu();
  for (const m of MINISTRIES) { z.dauerhaft.karten[m.id].frei = true; z.dauerhaft.karten[m.id].level = 5; }
  prestigeBereit(z);
  prestige(z, MINISTRIES);
  const M = aktiveMinistries(z);
  M.forEach((m, i) => {
    const k = kostenFaktor(kartenStaerke(z, MINISTRIES.find((x) => x.id === m.id)));
    // ab 0.35.2: >= 1 statt > 1 – seit 0.35.1 geben Karten-Level keine Boni mehr, der Faktor ist nur mit passendem
    // (zufällig gezogenem) Charakter größer als 1. Vorher flackerte der Test (~1 von 15 Läufen rot).
    assert.ok(k >= 1);
    assert.ok(nah(z.lauf.kosten[i], k));
    assert.ok(nah(m.basisKosten, PLAETZE[i].basisKosten * k));
    assert.ok(nah(m.automatisierenKosten, PLAETZE[i].automatisierenKosten * k));
    assert.ok(nah(preis(m, 1, 1), PLAETZE[i].basisKosten * k * PLAETZE[i].kostenFaktor));
  });
  assert.deepEqual(kostenFaktoren(z, MINISTRIES), z.lauf.kosten);
});

test('Kostenfaktor bleibt den ganzen Durchlauf fest, auch nach einem Level-up', () => {
  const z = neu();
  prestigeBereit(z);
  prestige(z, MINISTRIES);
  const vorher = [...z.lauf.kosten];
  const id = z.lauf.plaetze[0];
  const m = MINISTRIES.find((x) => x.id === id);
  z.dauerhaft.karten[id].frei = true;
  z.dauerhaft.karten[id].anzahl = 100;
  assert.ok(karteAufsteigen(z, m));
  assert.deepEqual(z.lauf.kosten, vorher);
  assert.equal(aktiveMinistries(z)[0].basisKosten, PLAETZE[0].basisKosten * vorher[0]);
});

test('Alter Durchlauf ohne Kostenfaktor (vor 0.19.0) und kaputte Werte → 1', () => {
  const z = neu();
  delete z.lauf.kosten;
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  assert.deepEqual(z.lauf.kosten, [1, 1, 1, 1, 1, 1, 1]);
  z.lauf.kosten = ['x', -5, Infinity, 0.3, 2, null];
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  assert.deepEqual(z.lauf.kosten, [1, 1, 1, 1, 2, 1, 1]);
});

test('Bauen und Stufen kosten den skalierten Preis', () => {
  const z = neu();
  z.dauerhaft.prestige = 1; // ab 0.33.0: ohne den Rabatt des allerersten Durchlaufs
  z.lauf.kosten = [10, 10, 1, 1, 1, 1, 1];
  const M = aktiveMinistries(z);
  z.lauf.spenden = PLAETZE[1].freischaltKosten * 10 - 1;
  assert.equal(bauen(z, M[1]), false, 'reicht nicht für den 10-fachen Baupreis');
  z.lauf.spenden += 1;
  assert.equal(bauen(z, M[1]), true);
  assert.equal(z.lauf.spenden, 0);
  z.lauf.spenden = preis(M[0], 1, 1);
  assert.equal(stufenKaufen(z, M[0], 1, () => 0.99).gekauft, 1);
  assert.ok(nah(preis(M[0], 1, 1), PLAETZE[0].basisKosten * 10 * PLAETZE[0].kostenFaktor));
});
