// Tests für 0.21.0: Eva (Tempo zum Antippen) und Stephanus (Spenden ohne Lobpreis), Marktplatz-Plätze. Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { charakterFuer, BESONDERE, ALLE_CHARAKTERE, GEWOEHNLICHE_CHARAKTERE } from '../js/inhalte/mitarbeiter/index.js';
import { neuerLauf, neuDauerhaft, ergaenzen, startMitarbeiter } from '../js/logik/speicher.js';
import { evaWerte, evaStatus, evaFaktor, evaStarten } from '../js/logik/eva.js';
import { alleFaktor, alleOhneAktiv, zeitVergeht, nachholen } from '../js/logik/spiel.js';
import { aktiveMinistries } from '../js/logik/plaetze.js';
import { selteneKarte } from '../js/logik/karten.js';
import { MARKTPLATZ } from '../design/marktplatz.js';
import { DORFRAND } from '../design/dorfrand.js'; // ab 0.32.0

const S = 1000;
const neu = (plaetze = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id)) => {
  const z = { lauf: neuerLauf(MINISTRIES, plaetze), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  startMitarbeiter(z.lauf, z.dauerhaft);
  return z;
};

test('Eva und Stephanus: Seltenheit, kein Ministry, Marktplatz, Kartennummern 021–022', () => {
  const eva = charakterFuer('eva'), st = charakterFuer('stephanus');
  assert.equal(eva.seltenheit, 'ultraSelten');
  assert.equal(st.seltenheit, 'sehrSelten');
  for (const c of [eva, st]) {
    assert.equal(c.ministry, null);
    assert.equal(c.stehtBei, undefined);
    assert.ok(BESONDERE.includes(c) && !GEWOEHNLICHE_CHARAKTERE.includes(c));
  }
  assert.equal(ALLE_CHARAKTERE.indexOf(eva) + 1, 21);
  assert.equal(ALLE_CHARAKTERE.indexOf(st) + 1, 22);
  // ultra selten wie Elia, sehr selten wie Ester
  const z = neu();
  const ultra = new Set(Array.from({ length: 40 }, (_, i) => selteneKarte(z, () => i / 40, 'ultraSelten').id));
  assert.ok(ultra.has('eva') && ultra.has('elia'));
  const sehr = new Set(Array.from({ length: 40 }, (_, i) => selteneKarte(z, () => i / 40, 'sehrSelten').id));
  assert.ok(sehr.has('stephanus') && sehr.has('ester'));
});

test('Eva: Dauer und Faktor pro Level abwechselnd (Lv. 2 +2 min, Lv. 3 +0,5 …), Abklingzeit 30 min', () => {
  assert.deepEqual(evaWerte(1), { dauerSek: 300, faktor: 2, abklingSek: 1800 });
  assert.deepEqual(evaWerte(2), { dauerSek: 420, faktor: 2, abklingSek: 1800 });
  assert.deepEqual(evaWerte(3), { dauerSek: 420, faktor: 2.5, abklingSek: 1800 });
  assert.deepEqual(evaWerte(4), { dauerSek: 540, faktor: 2.5, abklingSek: 1800 });
  assert.deepEqual(evaWerte(5), { dauerSek: 540, faktor: 3, abklingSek: 1800 });
  assert.deepEqual(evaWerte(10), { dauerSek: 900, faktor: 4, abklingSek: 1800 });
});

test('Eva: ohne Karte nichts; bereit → aktiv → Abklingen → bereit; alter Spielstand ohne evaStart', () => {
  const z = neu();
  const t0 = 1_000_000_000_000;
  assert.equal(evaStatus(z, t0).phase, 'fehlt');
  assert.equal(evaStarten(z, t0), false);
  assert.equal(evaFaktor(z, t0), 1);
  z.dauerhaft.mitarbeiter.eva = { level: 1, anzahl: 0 };
  assert.equal(evaStatus(z, t0).phase, 'bereit');
  assert.ok(evaStarten(z, t0));
  assert.equal(z.dauerhaft.evaStart, t0);
  assert.equal(evaStatus(z, t0 + 100 * S).phase, 'aktiv');
  assert.equal(evaFaktor(z, t0 + 100 * S), 2);
  assert.equal(evaStarten(z, t0 + 100 * S), false, 'nicht während des Boosts');
  assert.equal(evaStatus(z, t0 + 400 * S).phase, 'abklingen');
  assert.equal(evaFaktor(z, t0 + 400 * S), 1);
  assert.equal(evaStarten(z, t0 + 2000 * S), false, 'nicht während der Abklingzeit');
  assert.equal(evaStatus(z, t0 + 2100 * S).phase, 'bereit');
  assert.ok(evaStarten(z, t0 + 2100 * S));
  // Uhr zurückgestellt → abklingen (ab 0.36.0, B9; vorher bereit)
  assert.equal(evaStatus(z, t0).phase, 'abklingen');
  // alter / kaputter Spielstand
  delete z.dauerhaft.evaStart;
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  assert.equal(z.dauerhaft.evaStart, 0);
  z.dauerhaft.evaStart = 'kaputt';
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  assert.equal(z.dauerhaft.evaStart, 0);
});

test('Eva: wirkt nur in der Spielschleife (Faktor in zeitVergeht), beim Nachholen offline nicht', () => {
  const t0 = 1_000_000_000_000;
  const mitEva = () => {
    const z = neu();
    z.dauerhaft.mitarbeiter.eva = { level: 1, anzahl: 0 };
    evaStarten(z, t0);
    const m = aktiveMinistries(z)[0];
    z.lauf.ministries[m.id].stufe = 1;
    return { z, m };
  };
  // Spielschleife: Fortschritt × Faktor (multipliziert mit dem Tempo-Knopf, Annahme Claude)
  const a = mitEva();
  zeitVergeht(a.z, [a.m], 0.1, 3 * evaFaktor(a.z, t0 + S));
  const b = mitEva();
  zeitVergeht(b.z, [b.m], 0.1, 3);
  assert.ok(Math.abs(a.z.lauf.ministries[a.m.id].fortschritt - 2 * b.z.lauf.ministries[b.m.id].fortschritt) < 1e-9);
  // Nachholen kennt Eva nicht: Ergebnis wie ohne Eva
  const c = mitEva();
  const d = neu();
  const md = aktiveMinistries(d)[0];
  d.lauf.ministries[md.id].stufe = 1;
  for (const z of [c.z, d]) { const m = aktiveMinistries(z)[0]; z.lauf.ministries[m.id].automatisch = true; }
  nachholen(c.z, aktiveMinistries(c.z), t0, t0 + 60 * S);
  nachholen(d, aktiveMinistries(d), t0, t0 + 60 * S);
  assert.ok(d.lauf.spenden > 0);
  assert.equal(c.z.lauf.spenden, d.lauf.spenden);
});

test('Stephanus: Spenden aller Ministries ×2 (+0,5/Lv.), nur ohne Lobpreis im Durchlauf', () => {
  const ohne = MINISTRIES.filter((m) => m.id !== 'lobpreis').slice(0, PLAETZE.length).map((m) => m.id);
  const z = neu(ohne);
  assert.equal(alleFaktor(z), 1);
  z.dauerhaft.mitarbeiter.stephanus = { level: 1, anzahl: 0 };
  assert.ok(alleOhneAktiv(z, charakterFuer('stephanus')));
  assert.equal(alleFaktor(z), 2);
  z.dauerhaft.mitarbeiter.stephanus.level = 4;
  assert.equal(alleFaktor(z), 3.5);
  z.dauerhaft.mitarbeiter.maria = { level: 1, anzahl: 0 };
  assert.equal(alleFaktor(z), 3.5 * 1.3, 'multipliziert mit Maria');
  const mit = neu(['lobpreis', ...ohne.slice(1)]);
  mit.dauerhaft.mitarbeiter.stephanus = { level: 1, anzahl: 0 };
  assert.equal(alleOhneAktiv(mit, charakterFuer('stephanus')), false);
  assert.equal(alleFaktor(mit), 1);
});

test('Marktplatz: genug feste Plätze für alle Charaktere ohne Ministry (+ Reserve), keine doppelten', () => {
  // ab 0.32.0: Charaktere im Dorfrand (design/dorfrand.js → figuren) stehen nicht auf dem Marktplatz
  const imBereich = BESONDERE.filter((c) => !c.stehtBei && !DORFRAND.figuren?.some((f) => f.id === c.id));
  assert.ok(MARKTPLATZ.plaetze.length > imBereich.length, 'Reserve-Plätze');
  const ids = MARKTPLATZ.plaetze.filter((p) => p.id).map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const c of imBereich) assert.ok(ids.includes(c.id), c.id);
  for (const p of MARKTPLATZ.plaetze) assert.ok(p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1);
});

test('Marktplatz: Uhren (David, Daniel, Timotheus, Abraham, Eva) überlappen sich nicht', () => {
  // Uhr ≈ 66 × 20 px (z. B. „10:39 h“), mittig über dem Kopf (Füße − ca. 90 px), Figur 64 px hoch; geprüft für 320–440 px Weltbreite
  const mitUhr = ['david', 'daniel', 'timotheus', 'abraham', 'eva', 'gabriel']; // Gabriel ab 0.24.0
  for (const breite of [320, 390, 440]) {
    const hoehe = breite * MARKTPLATZ.seitenverhaeltnis;
    const uhren = mitUhr.map((id) => {
      const p = MARKTPLATZ.plaetze.find((q) => q.id === id);
      return { id, x: p.x * breite, y: p.y * hoehe - 90 };
    });
    for (let i = 0; i < uhren.length; i++) {
      for (let j = i + 1; j < uhren.length; j++) {
        const a = uhren[i], b = uhren[j];
        const getrennt = Math.abs(a.x - b.x) >= 66 || Math.abs(a.y - b.y) >= 20;
        assert.ok(getrennt, `${a.id} und ${b.id} bei ${breite} px`);
      }
    }
  }
});
