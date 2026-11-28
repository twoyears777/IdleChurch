// Automatische Tests für Zahlen, Formeln und Spiellogik.
// Ausführen: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatZahl } from '../js/core/zahlen.js';
import { preis, maxKaufbar, meilensteineBis, naechsterMeilenstein, vorherigerMeilenstein, ertragProZyklus } from '../js/core/formeln.js';
import { neuerLauf, neuDauerhaft } from '../js/core/speicher.js';
import { zeitVergeht, offlineNachholen, starten, freischalten, stufenKaufen, karteVerbessern, OFFLINE_MAX_SEK } from '../js/core/spiel.js';
import { MINISTRIES } from '../js/ministries/index.js';
import bibel from '../js/ministries/bibel.js';
import orgel from '../js/ministries/orgel.js';

const neu = () => ({ lauf: neuerLauf(MINISTRIES), dauerhaft: neuDauerhaft(MINISTRIES) });

test('Zahlen werden mit Kürzeln angezeigt', () => {
  assert.equal(formatZahl(0), '0');
  assert.equal(formatZahl(999), '999');
  assert.equal(formatZahl(1500), '1,50K');
  assert.equal(formatZahl(2.56e6), '2,56M');
  assert.equal(formatZahl(182.3e9), '182,3B');
  assert.equal(formatZahl(1e15), '1,00aa');
  assert.equal(formatZahl(1.67e18), '1,67ab');
  assert.equal(formatZahl(999999), '1,00M');
});

test('Ministry-Dateien sind vollständig und eindeutig', () => {
  const ids = new Set();
  for (const m of MINISTRIES) {
    for (const f of ['id', 'name', 'stufe', 'icon', 'freischaltKosten', 'basisKosten', 'kostenFaktor', 'basisErtrag', 'zyklusSek', 'karte']) {
      assert.ok(m[f] !== undefined, `${m.id} fehlt ${f}`);
    }
    assert.ok(!ids.has(m.id)); ids.add(m.id);
  }
  assert.deepEqual(MINISTRIES.map((m) => m.name), ['Bibelstufe', 'Orgelgottesdienst']);
});

test('Start: Bibelstufe gebaut, Orgel nicht, alles bei 0', () => {
  const z = neu();
  assert.equal(z.lauf.ministries.bibel.stufe, 1);
  assert.equal(z.lauf.ministries.orgel.stufe, 0);
  assert.equal(z.lauf.spenden, 0);
  assert.equal(z.dauerhaft.segen, 0);
});

test('Ohne Mitarbeiter: Antippen startet genau einen Zyklus', () => {
  const z = neu();
  zeitVergeht(z, MINISTRIES, 10);
  assert.equal(z.lauf.spenden, 0, 'ohne Antippen passiert nichts');
  assert.ok(starten(z, bibel));
  zeitVergeht(z, MINISTRIES, 1.9);
  assert.equal(z.lauf.spenden, 0);
  const { ausgezahlt } = zeitVergeht(z, MINISTRIES, 0.2);
  assert.equal(z.lauf.spenden, 1);
  assert.deepEqual(ausgezahlt, ['bibel']);
  zeitVergeht(z, MINISTRIES, 10);
  assert.equal(z.lauf.spenden, 1, 'wartet danach wieder');
});

test('Preise steigen, MAX kauft so viel wie möglich', () => {
  assert.ok(preis(bibel, 2) > preis(bibel, 1));
  const z = neu();
  z.lauf.spenden = 100;
  const n = maxKaufbar(bibel, 1, 100);
  assert.ok(preis(bibel, 1, n) <= 100 && preis(bibel, 1, n + 1) > 100);
  assert.equal(stufenKaufen(z, bibel, 'max'), n);
  assert.equal(z.lauf.ministries.bibel.stufe, 1 + n);
  assert.ok(z.lauf.spenden >= 0);
  assert.equal(stufenKaufen(z, bibel, 1), z.lauf.spenden >= preis(bibel, 1 + n) ? 1 : 0);
});

test('Orgel freischalten kostet Spenden', () => {
  const z = neu();
  z.lauf.spenden = 59;
  assert.equal(freischalten(z, orgel), false);
  z.lauf.spenden = 60;
  assert.equal(freischalten(z, orgel), true);
  assert.equal(z.lauf.ministries.orgel.stufe, 1);
  assert.equal(z.lauf.spenden, 0);
  assert.equal(stufenKaufen(z, orgel, 1), 0);
});

test('Meilensteine verdoppeln den Ertrag', () => {
  assert.equal(meilensteineBis(9), 0);
  assert.equal(meilensteineBis(10), 1);
  assert.equal(meilensteineBis(100), 4);
  assert.equal(meilensteineBis(150), 5);
  assert.equal(naechsterMeilenstein(25), 50);
  assert.equal(naechsterMeilenstein(120), 150);
  assert.equal(vorherigerMeilenstein(120), 100);
  const k = { mitarbeiter: false, ausstattung: 0, tempo: 0 };
  assert.equal(ertragProZyklus(bibel, 10, k), 20);
});

test('Karten kosten Segen, ohne Segen geht nichts', () => {
  const z = neu();
  assert.equal(karteVerbessern(z, bibel, 'mitarbeiter'), false);
  z.dauerhaft.segen = 3;
  assert.equal(karteVerbessern(z, bibel, 'mitarbeiter'), true);
  assert.equal(z.dauerhaft.segen, 2);
  assert.equal(karteVerbessern(z, bibel, 'mitarbeiter'), false, 'nur einmal');
  assert.equal(karteVerbessern(z, bibel, 'ausstattung'), true);
  assert.equal(z.dauerhaft.karten.bibel.ausstattung, 1);
});

test('Mit Mitarbeiter läuft das Ministry automatisch und offline', () => {
  const z = neu();
  z.dauerhaft.karten.bibel.mitarbeiter = true;
  zeitVergeht(z, MINISTRIES, 10);
  assert.equal(z.lauf.spenden, 5);
  const jetzt = Date.now();
  const { verdient, sek } = offlineNachholen(z, MINISTRIES, jetzt - 24 * 3600 * 1000, jetzt);
  assert.equal(sek, OFFLINE_MAX_SEK, 'gedeckelt auf 8 Stunden');
  assert.equal(verdient, OFFLINE_MAX_SEK / 2);
});

test('Spielstand ist in Durchlauf und Dauerhaft getrennt', () => {
  const z = neu();
  assert.ok('spenden' in z.lauf && !('segen' in z.lauf));
  assert.ok('karten' in z.dauerhaft && !('spenden' in z.dauerhaft));
});
