// Automatische Tests für Spielregeln und Logik. Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zahl } from '../js/ansicht/format.js';
import { REGELN } from '../js/inhalte/regeln.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { MITARBEITER, mitarbeiterFuer } from '../js/inhalte/mitarbeiter/index.js';
import { ertragProSekunde, preis, bezahlbar, maxAnzahl, boniBis, naechsterBonus, vorherigerBonus, ertragProDurchlauf, mitarbeiterBoni } from '../js/logik/formeln.js';
import { neuerLauf, neuDauerhaft, ergaenzen, laden, speichern, meldungMerken, meldungHolen } from '../js/logik/speicher.js';
import {
  zeitVergeht, nachholen, einsammeln, bereit, bauen, stufenKaufen, automatisieren, kannAutomatisieren,
  karteAufsteigen, mitarbeiterAufsteigen, karteLevelPreis, mitarbeiterLevelPreis, mitarbeiterLevel, meldungZeigen, spendenProSekunde,
} from '../js/logik/spiel.js';

const [bibel, orgel] = MINISTRIES;
const neu = () => {
  const z = { lauf: neuerLauf(MINISTRIES), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  return z;
};
const speicherAttrappe = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };

test('Zahlen mit Kürzeln', () => {
  assert.equal(zahl(999), '999');
  assert.equal(zahl(1500), '1,50K');
  assert.equal(zahl(182.3e9), '182,3B');
  assert.equal(zahl(1e15), '1,00aa');
  assert.equal(zahl(999999), '1,00M');
});

test('Fünf Ministries in der richtigen Reihenfolge, jedes mit Mitarbeiter', () => {
  assert.deepEqual(MINISTRIES.map((m) => m.name),
    ['Bibelstunde', 'Orgelgottesdienst', 'Jugendkreis', 'Seniorennachmittag', 'Lobpreisgottesdienst']);
  MINISTRIES.forEach((m, i) => {
    assert.equal(m.nr, i + 1);
    assert.ok(mitarbeiterFuer(m.id), `${m.id} hat keinen Mitarbeiter`);
    if (i > 0) assert.ok(m.freischaltKosten > MINISTRIES[i - 1].freischaltKosten);
  });
  assert.equal(new Set(MITARBEITER.map((m) => m.ministry)).size, MITARBEITER.length);
});

test('Start: Bibelstunde gebaut, Hanna ist da, sonst nichts', () => {
  const z = neu();
  assert.equal(z.lauf.ministries.bibel.stufe, 1);
  assert.equal(z.lauf.ministries.orgel.stufe, 0);
  assert.equal(mitarbeiterLevel(z, 'bibel'), 1);
  assert.equal(mitarbeiterLevel(z, 'orgel'), 0);
});

test('Ohne Automatisierung: läuft von selbst, wartet am Ende aufs Einsammeln', () => {
  const z = neu();
  zeitVergeht(z, MINISTRIES, 1);
  assert.equal(bereit(z, bibel), false);
  zeitVergeht(z, MINISTRIES, 5);
  assert.equal(bereit(z, bibel), true);
  assert.equal(z.lauf.spenden, 0, 'nichts ohne Antippen');
  assert.equal(einsammeln(z, bibel), 1);
  assert.equal(z.lauf.spenden, 1);
  assert.equal(bereit(z, bibel), false, 'nächster Durchlauf startet');
  assert.equal(einsammeln(z, bibel), 0);
});

test('MAX geht nur bis zum nächsten Bonus, Bonus gibt Segen', () => {
  const z = neu();
  z.lauf.spenden = 1e6;
  assert.equal(maxAnzahl(bibel, 1, 1e6), 9);
  const r = stufenKaufen(z, bibel, 'max');
  assert.equal(r.gekauft, 9);
  assert.equal(z.lauf.ministries.bibel.stufe, 10);
  assert.equal(r.boni, 1);
  assert.equal(z.dauerhaft.segen, REGELN.segenProBonus);
  assert.equal(stufenKaufen(z, bibel, 'max').gekauft, 15, 'dann bis 25');
  assert.equal(z.dauerhaft.segen, 2 * REGELN.segenProBonus);
});

test('MAX ohne genug Geld kauft so viel wie bezahlbar', () => {
  const n = bezahlbar(bibel, 1, 20);
  assert.ok(n > 0 && n < 9);
  assert.equal(maxAnzahl(bibel, 1, 20), n);
  assert.ok(preis(bibel, 1, n) <= 20);
});

test('Boni-Stufen', () => {
  assert.equal(boniBis(9), 0);
  assert.equal(boniBis(10), 1);
  assert.equal(boniBis(150), 5);
  assert.equal(naechsterBonus(25), 50);
  assert.equal(naechsterBonus(120), 150);
  assert.equal(vorherigerBonus(120), 100);
  assert.equal(ertragProDurchlauf(bibel, 10, { level: 1 }), 20);
});

test('Bauen gibt den Mitarbeiter', () => {
  const z = neu();
  z.lauf.spenden = orgel.freischaltKosten;
  assert.equal(bauen(z, orgel), true);
  assert.equal(mitarbeiterLevel(z, 'orgel'), 1);
});

test('Automatisieren braucht Mitarbeiter und Spenden', () => {
  const z = neu();
  z.lauf.spenden = bibel.automatisierenKosten - 1;
  assert.equal(kannAutomatisieren(z, bibel), false);
  z.lauf.spenden = bibel.automatisierenKosten;
  assert.equal(kannAutomatisieren(z, orgel), false, 'Orgel nicht gebaut, kein Mitarbeiter');
  assert.equal(automatisieren(z, bibel), true);
  assert.equal(z.lauf.spenden, 0);
  assert.equal(kannAutomatisieren(z, bibel), false, 'nur einmal');
  delete z.dauerhaft.mitarbeiter.hanna;
  z.lauf.ministries.bibel.automatisch = false;
  z.lauf.spenden = 1e9;
  assert.equal(kannAutomatisieren(z, bibel), false, 'ohne Mitarbeiter geht es nicht');
});

test('Automatisiert: sammelt selbst ein, auch nach dem Weglegen (max. 8 h)', () => {
  const z = neu();
  z.lauf.ministries.bibel.automatisch = true;
  zeitVergeht(z, MINISTRIES, 10);
  assert.equal(z.lauf.spenden, 5);
  const jetzt = Date.now();
  const r = nachholen(z, MINISTRIES, jetzt - 24 * 3600e3, jetzt);
  assert.equal(r.sek, REGELN.offlineMaxStunden * 3600);
  assert.equal(r.verdient, r.sek / 2);
});

test('Nicht automatisiert: beim Weglegen nur bis zum Ende des Durchlaufs', () => {
  const z = neu();
  const jetzt = Date.now();
  const r = nachholen(z, MINISTRIES, jetzt - 3600e3, jetzt);
  assert.equal(r.verdient, 0);
  assert.equal(bereit(z, bibel), true);
});

test('Spielstand speichern und laden (zwei Teile, Mitarbeiter dauerhaft)', () => {
  const s = speicherAttrappe();
  const z = neu();
  z.lauf.spenden = 123;
  z.lauf.ministries.bibel.automatisch = true;
  z.dauerhaft.segen = 4;
  speichern(z, 1000, s);
  const g = laden(MINISTRIES, s);
  assert.equal(g.lauf.spenden, 123);
  assert.equal(g.lauf.ministries.bibel.automatisch, true);
  assert.equal(g.dauerhaft.segen, 4);
  assert.equal(g.dauerhaft.mitarbeiter.hanna.level, 1);
  assert.equal(g.zuletzt, 1000);
  assert.ok(!('mitarbeiter' in g.lauf) && !('spenden' in g.dauerhaft));
});

test('Alter Spielstand (Version 1) wird übernommen', () => {
  const s = speicherAttrappe();
  s.setItem('idlechurch_lauf', JSON.stringify({ version: 1, spenden: 50, ministries: { bibel: { stufe: 12, fortschritt: 1, laeuft: true } } }));
  s.setItem('idlechurch_dauerhaft', JSON.stringify({ version: 1, segen: 2, karten: { bibel: { mitarbeiter: true, ausstattung: 1, tempo: 0 } } }));
  const g = laden(MINISTRIES, s);
  assert.equal(g.lauf.ministries.bibel.stufe, 12);
  assert.equal(g.lauf.ministries.lobpreis.stufe, 0);
  assert.equal(g.dauerhaft.karten.bibel.level, 2, 'alte Ausstattung 1 wird Level 2');
  assert.equal(g.dauerhaft.mitarbeiter.hanna.level, 1);
});

test('Ministry-Karte: Nächstes Level kostet Segen und bringt den Bonus aus der Datei', () => {
  const z = neu();
  const k = z.dauerhaft.karten.bibel;
  assert.equal(k.level, 1);
  assert.equal(karteAufsteigen(z, bibel), false, 'ohne Segen nicht');
  z.dauerhaft.segen = bibel.karte.level[0].kosten;
  const vorher = ertragProDurchlauf(bibel, 1, k);
  assert.equal(karteAufsteigen(z, bibel), true);
  assert.equal(k.level, 2);
  assert.equal(z.dauerhaft.segen, 0);
  assert.equal(ertragProDurchlauf(bibel, 1, k), vorher * bibel.karte.level[0].ertrag);
  k.level = bibel.karte.level.length + 1;
  assert.equal(karteLevelPreis(bibel, k), null, 'höchstes Level');
});

test('Charakter-Karte: Nächstes Level kostet Segen', () => {
  const z = neu();
  assert.equal(mitarbeiterAufsteigen(z, 'hanna'), false);
  z.dauerhaft.segen = mitarbeiterLevelPreis(1);
  assert.equal(mitarbeiterAufsteigen(z, 'hanna'), true);
  assert.equal(mitarbeiterLevel(z, 'bibel'), 2);
  assert.equal(mitarbeiterAufsteigen(z, 'johann'), false, 'nicht vorhandener Mitarbeiter');
  assert.equal(mitarbeiterLevelPreis(REGELN.mitarbeiterMaxLevel), null);
});

test('Mitarbeiter-Level: abwechselnd Ertrag und Tempo', () => {
  assert.deepEqual(mitarbeiterBoni(1), { ertrag: 1, tempo: 1 });
  assert.equal(mitarbeiterBoni(2).ertrag, REGELN.mitarbeiterErtragFaktor);
  assert.equal(mitarbeiterBoni(3).tempo, REGELN.mitarbeiterTempoFaktor);
});

test('Homebildschirm-App: version.json, Service Worker und Manifest vorhanden', async () => {
  const { readFileSync } = await import('node:fs');
  const wurzel = new URL('..', import.meta.url).pathname;
  const v = JSON.parse(readFileSync(wurzel + 'version.json', 'utf8'));
  assert.equal(typeof v.version, 'string');
  const mf = JSON.parse(readFileSync(wurzel + 'manifest.json', 'utf8'));
  assert.equal(mf.display, 'standalone');
  assert.ok(readFileSync(wurzel + 'sw.js', 'utf8').includes("addEventListener('fetch'"));
});

test('Ministry-Karte wird mit dem Bauen freigeschaltet und bleibt', async () => {
  const { ministryKarteFrei } = await import('../js/logik/spiel.js');
  const z = neu();
  assert.equal(ministryKarteFrei(z, 'bibel'), true);
  assert.equal(ministryKarteFrei(z, 'orgel'), false);
  z.lauf.spenden = orgel.freischaltKosten;
  bauen(z, orgel);
  assert.equal(ministryKarteFrei(z, 'orgel'), true);
  z.lauf = neuerLauf(MINISTRIES); // wie bei einem späteren Prestige
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  assert.equal(ministryKarteFrei(z, 'orgel'), true);
});

test('Meldung "Willkommen zurück" übersteht das Neuladen beim Update', () => {
  const m = new Map();
  const s = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
  meldungMerken(null, s);
  assert.equal(meldungHolen(s), null);
  meldungMerken({ verdient: 0, sek: 60 }, s);
  assert.equal(meldungHolen(s), null);
  meldungMerken({ verdient: 1234, sek: 3600 }, s);
  assert.deepEqual(meldungHolen(s), { verdient: 1234, sek: 3600 });
  assert.equal(meldungHolen(s), null, 'nur einmal anzeigen');
});

test('Meldung "Willkommen zurück" erst ab 60 Sekunden weg', () => {
  assert.equal(REGELN.offlineMeldungAbSekunden, 60);
  assert.equal(meldungZeigen(500, 5), false);
  assert.equal(meldungZeigen(500, 59.9), false);
  assert.equal(meldungZeigen(500, 60), true);
  assert.equal(meldungZeigen(0, 3600), false);
  // Kurz weg: Spenden kommen trotzdem dazu
  const z = neu();
  bauen(z, bibel); z.lauf.spenden = 1e9; automatisieren(z, bibel);
  const vorher = z.lauf.spenden;
  const jetzt = Date.now();
  const r = nachholen(z, MINISTRIES, jetzt - 30e3, jetzt);
  assert.ok(r.verdient > 0);
  assert.equal(z.lauf.spenden, vorher + r.verdient);
  assert.equal(meldungZeigen(r.verdient, r.sek), false);
});

test('Spenden-Übersicht: nur automatisierte Ministries, größter Ertrag zuerst, Summe wie im Kopf', () => {
  const z = neu();
  assert.deepEqual(spendenProSekunde(z, MINISTRIES), { summe: 0, liste: [] }, 'ohne AUTO ist die Liste leer');
  z.lauf.spenden = 1e12;
  bauen(z, orgel);
  z.lauf.ministries.bibel.automatisch = true;
  let r = spendenProSekunde(z, MINISTRIES);
  assert.deepEqual(r.liste.map((e) => e.ministry.id), ['bibel'], 'Orgel ohne AUTO fehlt');
  z.lauf.ministries.orgel.automatisch = true;
  r = spendenProSekunde(z, MINISTRIES);
  assert.equal(r.liste.length, 2);
  assert.ok(r.liste[0].proSek >= r.liste[1].proSek, 'sortiert');
  const b = ertragProSekunde(bibel, 1, z.dauerhaft.karten.bibel, mitarbeiterLevel(z, 'bibel'));
  const o = ertragProSekunde(orgel, 1, z.dauerhaft.karten.orgel, mitarbeiterLevel(z, 'orgel'));
  assert.ok(Math.abs(r.summe - (b + o)) < 1e-9);
  assert.ok(Math.abs(r.liste.reduce((s, e) => s + e.anteil, 0) - 1) < 1e-9, 'Anteile ergeben 100 %');
});
