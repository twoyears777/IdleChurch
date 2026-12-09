// Tests für 0.69.0 (Sicherheits-/Stabilitäts-/Logik-Check, Claude): Uhr in der Zukunft, Ruth-Betrag, Event-Stand,
// fester Zufall im Karten-Shop und beim Stufenkauf, Übernahme aus der Wolke paarweise. Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGELN } from '../js/inhalte/regeln.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { charakterFuer } from '../js/inhalte/mitarbeiter/index.js';
import { ergaenzen, neuDauerhaft, neuerLauf, startMitarbeiter, standUebernehmen } from '../js/logik/speicher.js';
import { zeitSegenRest } from '../js/logik/zeitsegen.js';
import { evaStatus, evaWerte } from '../js/logik/eva.js';
import { tempoStatus, tempoStarten } from '../js/logik/tempo.js';
import { jesusStatus, jesusWerte } from '../js/logik/jesus.js';
import { ruthAbholen } from '../js/logik/ruth.js';
import { spaeterZufall } from '../js/logik/zufall.js';
import { EVENTS } from '../js/inhalte/events/index.js';
import { eventStandPruefen } from '../js/logik/eventlauf.js';
import { saeen } from './hilfen.mjs';

saeen();
const FEST = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id);
const neu = () => {
  const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  startMitarbeiter(z.lauf, z.dauerhaft);
  return z;
};
const H = 3600 * 1000;
const t0 = 1_000_000_000_000;

test('0.69.0: Zeit-Charakter mit Start in der Zukunft → volle Wartezeit ab jetzt, kein Hängen bis die Uhr aufholt', () => {
  const z = neu();
  const david = charakterFuer('david');
  z.dauerhaft.mitarbeiter.david = { level: 1, anzahl: 0 };
  const voll = zeitSegenRest(z, david, t0);
  assert.ok(voll > 0, 'David hat eine Wartezeit');
  z.dauerhaft.zeitSegen = { david: t0 + 30 * H }; // Uhr war 30 h vorgestellt
  assert.equal(zeitSegenRest(z, david, t0), voll);
  assert.equal(zeitSegenRest(z, david, t0 + voll * 1000), 0, 'nach einer vollen Wartezeit echter Zeit bereit');
});

test('0.69.0: Eva/Tempo/Jesus mit Start in der Zukunft → Abklingen beginnt jetzt', () => {
  const z = neu();
  z.dauerhaft.mitarbeiter.eva = { level: 1, anzahl: 0 };
  const { abklingSek } = evaWerte(1);
  z.dauerhaft.evaStart = t0 + 30 * H;
  const st = evaStatus(z, t0);
  assert.equal(st.phase, 'abklingen');
  assert.equal(st.rest, abklingSek);
  assert.equal(evaStatus(z, t0 + abklingSek * 1000).phase, 'bereit');

  z.dauerhaft.tempoStart = t0 + 30 * H;
  assert.equal(tempoStatus(z, t0).phase, 'abklingen');
  assert.equal(tempoStatus(z, t0 + REGELN.tempoAbklingSek * 1000).phase, 'bereit');
  assert.equal(tempoStarten(z, t0 + REGELN.tempoAbklingSek * 1000), true);

  z.dauerhaft.mitarbeiter.jesus = { level: 1, anzahl: 0 };
  z.dauerhaft.jesusZuletzt = t0 + 30 * H;
  const j = jesusStatus(z, t0);
  if (j.phase !== 'fehlt') {
    const sek = jesusWerte(1).abklingSek;
    assert.equal(j.rest, sek);
    assert.equal(jesusStatus(z, t0 + sek * 1000).phase, 'bereit');
  }
});

test('0.69.0: Ruth gibt den wirklich gutgeschriebenen Betrag zurück', () => {
  const z = neu();
  z.dauerhaft.mitarbeiter.ruth = { level: 1, anzahl: 0 };
  z.lauf.ruthVorrat = 64; // 67-Aufrundung kann mehr gutschreiben als den Vorrat
  const vorher = z.lauf.spenden;
  const r = ruthAbholen(z, t0);
  if (r > 0) assert.equal(z.lauf.spenden - vorher, r);
});

test('0.69.0: Event-Stand mit kaputtem lauf/dauerhaft → neuer Stand statt Absturz', () => {
  const e = EVENTS[0];
  for (const kaputt of ['text', 5, [], null]) {
    const s = eventStandPruefen({ event: { id: e.id, version: 99 }, lauf: kaputt, dauerhaft: {} }, e, MINISTRIES, t0);
    assert.equal(typeof s.lauf, 'object');
    assert.ok(!Array.isArray(s.lauf));
  }
});

test('0.69.0: spaeterZufall zählt erst beim Würfeln weiter und ist fest pro Spielstand', () => {
  const z = neu();
  z.dauerhaft.zufallSaat = 42; z.dauerhaft.zufallZaehler = 7;
  spaeterZufall(z); // nie gewürfelt
  assert.equal(z.dauerhaft.zufallZaehler, 7);
  const a = spaeterZufall(z)();
  assert.equal(z.dauerhaft.zufallZaehler, 8);
  const z2 = neu(); z2.dauerhaft.zufallSaat = 42; z2.dauerhaft.zufallZaehler = 7;
  assert.equal(spaeterZufall(z2)(), a, 'gleicher Stand → gleiches Ergebnis');
});

test('0.69.0: Karten-Shop-Zeitblock, Stufenkauf, Kaufen nutzen den festen Zufall und das frische Ministry (main.js)', () => {
  const main = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  assert.ok(!/kartenshopSichern\(zustand, Date\.now\(\)\)/.test(main), 'kein Karten-Shop-Würfeln mit Math.random');
  assert.ok(/stufenKaufen\(zustand, m, anzahl, spaeterZufall\(zustand\)\)/.test(main));
  assert.ok(/kaufen\(alt, anzahl\) \{\n\s+const m = ministryFuer\(zustand, alt\.id\)/.test(main), 'Kaufen mit frischem Ministry');
});

test('0.69.0: Übernahme aus der Wolke schreibt Lauf + Dauerhaft paarweise (voller Speicher)', () => {
  const daten = {};
  const speicher = {
    getItem: (k) => (k in daten ? daten[k] : null),
    setItem: (k, v) => { if (k === 'idlechurch_dauerhaft') throw new Error('QuotaExceededError'); daten[k] = String(v); },
    removeItem: (k) => { delete daten[k]; },
  };
  daten.idlechurch_lauf = JSON.stringify({ alt: true });
  const ok = standUebernehmen({ lauf: { neu: true }, dauerhaft: { prestige: 1 } }, null, speicher);
  assert.equal(ok, false);
  assert.deepEqual(JSON.parse(daten.idlechurch_lauf), { alt: true }, 'alter Lauf bleibt, kein halber Stand');
});

test('0.69.0: Eisdisco-Belohnungen Plätze 1–3 (Wunsch Lukas) – Karten werden gegeben, Segen unverändert', async () => {
  const { belohnungGeben } = await import('../js/logik/eventlauf.js');
  const e = EVENTS.find((x) => x.id === 'eisdisco-2026');
  const erwartet = [['isaak', 'jakob', 'abraham', 'josua', 'aaron', 'mose'], ['isaak', 'jakob', 'abraham'], ['isaak', 'jakob']];
  const segen = [300, 250, 200];
  erwartet.forEach((ids, i) => {
    const b = e.belohnungen[i];
    assert.equal(b.segen, segen[i]);
    assert.deepEqual(Object.keys(b.karten).sort(), [...ids].sort());
    assert.ok(Object.values(b.karten).every((n) => n === 1));
    const z = neu();
    const r = belohnungGeben(z, e, b, () => 0.5, i + 1);
    const gegeben = r.karten.map((k) => k.id).sort();
    assert.deepEqual([...new Set(gegeben)], [...ids].sort());
  });
  assert.ok(!e.belohnungen[3].karten, 'ab Platz 4 nur Segen');
});
