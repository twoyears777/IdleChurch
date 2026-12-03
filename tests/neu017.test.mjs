// Tests für 0.17.0: Tempo-Knopf x2. Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGELN } from '../js/inhalte/regeln.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { neuerLauf, neuDauerhaft, ergaenzen, startMitarbeiter } from '../js/logik/speicher.js';
import { tempoStatus, tempoFaktor, tempoStarten } from '../js/logik/tempo.js';
import { zeitVergeht, nachholen, bauen, dauer, prestige } from '../js/logik/spiel.js';
import { aktiveMinistries } from '../js/logik/plaetze.js';
import { charakterFuer } from '../js/inhalte/mitarbeiter/index.js';

const FEST = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id);
const neu = () => {
  const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  startMitarbeiter(z.lauf, z.dauerhaft);
  return z;
};
const t0 = 1_000_000_000_000;
const S = 1000;

test('Tempo-Knopf: Regeln 1 min ×2, danach 5 min Abklingzeit', () => {
  assert.equal(REGELN.tempoFaktor, 3);
  assert.equal(REGELN.tempoDauerSek, 60);
  assert.equal(REGELN.tempoAbklingSek, 300);
});

test('Tempo-Knopf: bereit → aktiv → abklingen → bereit', () => {
  const z = neu();
  assert.equal(tempoStatus(z, t0).phase, 'bereit');
  assert.equal(tempoFaktor(z, t0), 1);
  assert.ok(tempoStarten(z, t0));
  assert.equal(tempoStatus(z, t0 + 10 * S).phase, 'aktiv');
  assert.equal(Math.round(tempoStatus(z, t0 + 10 * S).rest), 50);
  assert.equal(tempoFaktor(z, t0 + 59 * S), 3);
  assert.equal(tempoStarten(z, t0 + 30 * S), false, 'während des Boosts nicht nochmal');
  assert.equal(tempoStatus(z, t0 + 61 * S).phase, 'abklingen');
  assert.equal(tempoFaktor(z, t0 + 61 * S), 1);
  assert.equal(tempoStarten(z, t0 + 200 * S), false, 'während der Abklingzeit nicht');
  assert.equal(Math.round(tempoStatus(z, t0 + 120 * S).rest), 240);
  assert.equal(tempoStatus(z, t0 + 360 * S).phase, 'bereit');
  assert.ok(tempoStarten(z, t0 + 360 * S));
});

test('Tempo-Knopf: Uhr zurückgestellt → abklingen (ab 0.36.0, B9), kaputter Wert wird repariert', () => {
  const z = neu();
  tempoStarten(z, t0);
  assert.equal(tempoStatus(z, t0 - 5 * S).phase, 'abklingen');
  assert.equal(tempoStarten(z, t0 - 5 * S), false, 'Uhr zurück macht den Knopf nicht bereit');
  z.dauerhaft.tempoStart = 'kaputt';
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  assert.equal(z.dauerhaft.tempoStart, 0);
});

test('Tempo-Knopf: Ministries laufen doppelt so schnell, offline ohne x2', () => {
  const a = neu();
  const b = neu();
  const m = aktiveMinistries(a)[0];
  for (const z of [a, b]) { z.lauf.spenden = 1e9; bauen(z, m); }
  const d = dauer(a, m);
  zeitVergeht(a, [m], d / 4, 2);
  zeitVergeht(b, [m], d / 4);
  assert.ok(Math.abs(a.lauf.ministries[m.id].fortschritt - d / 2) < 1e-9);
  assert.ok(Math.abs(b.lauf.ministries[m.id].fortschritt - d / 4) < 1e-9);
  // nachholen kennt keinen Tempo-Faktor
  const c = neu(); c.lauf.spenden = 1e9; bauen(c, m);
  const sek = Math.max(1.5, d * 0.4); // nachholen beginnt erst ab 1 s
  nachholen(c, [m], t0, t0 + sek * S);
  assert.ok(Math.abs(c.lauf.ministries[m.id].fortschritt - Math.min(sek, d)) < 1e-6);
});

test('Tempo-Knopf: bleibt bei Prestige erhalten (dauerhafter Spielstand)', () => {
  const z = neu();
  tempoStarten(z, t0);
  for (const m of aktiveMinistries(z)) z.lauf.ministries[m.id].stufe = 10;
  prestige(z, MINISTRIES, () => 0.3);
  assert.equal(z.dauerhaft.tempoStart, t0);
});

test('Prestige: kleine Chance auf seltene und sehr seltene Karten (ab 0.17.0)', () => {
  assert.equal(REGELN.prestigeSelteneChance, 0.02);
  assert.equal(REGELN.prestigeSehrSelteneChance, 0.005);
  const seltenheit = (k) => {
    if (k.art === 'ministry') return MINISTRIES.find((m) => m.id === k.id)?.seltenheit || 'gewoehnlich';
    return charakterFuer(k.id)?.seltenheit || 'gewoehnlich';
  };
  const zaehlen = (zufall) => {
    const z = neu();
    for (const m of aktiveMinistries(z)) z.lauf.ministries[m.id].stufe = 10;
    return prestige(z, MINISTRIES, zufall).karten.map(seltenheit);
  };
  // Würfel immer unter 0,5 % → jede Karte sehr selten; zwischen 0,5 % und 2,5 % → selten; darüber → gewöhnlich
  assert.ok(zaehlen(() => 0.001).every((s) => s === 'sehrSelten'));
  assert.ok(zaehlen(() => 0.01).every((s) => s === 'selten'));
  assert.ok(zaehlen(() => 0.5).every((s) => s === 'gewoehnlich'));
});
