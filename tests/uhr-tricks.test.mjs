// Tests: Uhr-Tricks (ab 0.36.0, Aufräum-Analyse B5/B9).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { neuerLauf, neuDauerhaft, ergaenzen, startMitarbeiter, speichern } from '../js/logik/speicher.js';
import { nachholen } from '../js/logik/spiel.js';
import { aktiveMinistries } from '../js/logik/plaetze.js';
import { passTempoFaktor, passTempoRest, passErgaenzen } from '../js/logik/pass.js';
import { eventSpeichern } from '../js/logik/eventlauf.js';

const FEST = MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id);
const neu = () => {
  const z = { lauf: neuerLauf(MINISTRIES, FEST), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  startMitarbeiter(z.lauf, z.dauerhaft);
  return z;
};
const speicherAttrappe = () => { const m = new Map(); return { m, getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(String(k), String(v)) }; };
const t0 = 1_000_000_000_000;
const H = 3600 * 1000;

test('0.36.0 B5: Zeitstempel beim Speichern geht nie rückwärts', () => {
  const z = neu();
  const s = speicherAttrappe();
  speichern(z, t0 + 8 * H, s); // Uhr vorgestellt
  assert.equal(z.zuletzt, t0 + 8 * H);
  speichern(z, t0, s); // Uhr zurückgestellt
  assert.equal(z.zuletzt, t0 + 8 * H, 'Stempel bleibt auf der höchsten gesehenen Zeit');
  assert.equal(Number(s.getItem('idlechurch_zuletzt')), t0 + 8 * H);
});

test('0.36.0 B5: Uhr-Trick (vor, zurück, wieder vor) bringt den Offline-Ertrag nicht mehrfach', () => {
  const z = neu();
  z.lauf.ministries[FEST[0]].auto = true; // ohne Automatisierung gäbe es offline nichts
  const s = speicherAttrappe();
  speichern(z, t0, s);
  const m = aktiveMinistries(z);
  // 1. Runde: Uhr +8 h
  const r1 = nachholen(z, m, z.zuletzt, t0 + 8 * H);
  speichern(z, t0 + 8 * H, s);
  // Uhr zurück auf t0: nichts nachzuholen, Stempel bleibt
  const r2 = nachholen(z, m, z.zuletzt, t0);
  speichern(z, t0, s);
  // 2. Runde: Uhr wieder +8 h (gleiche Zeit wie in Runde 1) → nichts mehr
  const r3 = nachholen(z, m, z.zuletzt, t0 + 8 * H);
  assert.ok(r1.sek > 0);
  assert.equal(r2.sek, 0);
  assert.equal(r3.sek, 0, 'vorher gab es hier noch einmal den vollen Ertrag');
});

test('0.36.0 B5: Event-Stand-Stempel geht nie rückwärts', () => {
  const s = speicherAttrappe();
  const stand = { zuletzt: t0 + 8 * H };
  eventSpeichern({ id: 'test' }, stand, s, t0);
  assert.equal(stand.zuletzt, t0 + 8 * H);
  eventSpeichern({ id: 'test' }, stand, s, t0 + 9 * H);
  assert.equal(stand.zuletzt, t0 + 9 * H);
});

test('0.36.0 B9: Pass-Tempo gilt nicht, wenn die Uhr vor dem Start steht', () => {
  const z = { dauerhaft: { passTempo: { start: t0, bis: t0 + 0.5 * H, faktor: 2 } } };
  assert.equal(passTempoFaktor(z, t0 + 0.25 * H), 2);
  assert.equal(passTempoFaktor(z, t0 - 40 * H), 1, 'Uhr zurück: vorher fast 2 Tage Tempo');
  assert.equal(passTempoRest(z, t0 - 40 * H), 0);
  // alter Spielstand ohne start: wird ergänzt, gilt wie bisher bis „bis“
  const alt = { passTempo: { bis: t0 + H, faktor: 3 } };
  passErgaenzen({}, alt);
  assert.equal(alt.passTempo.start, 0);
  assert.equal(passTempoFaktor({ dauerhaft: alt }, t0), 3);
});

// ---------- B8: Sicherung nur paarweise ----------
import { laden } from '../js/logik/speicher.js';
test('0.36.0 B8: ist nur der Lauf kaputt, kommen Lauf UND Dauerhaft aus der Sicherung', () => {
  const s = speicherAttrappe();
  const alt = neu();
  alt.dauerhaft.segen = 10; alt.lauf.spenden = 111;
  s.setItem('idlechurch_sicherung', JSON.stringify({ lauf: alt.lauf, dauerhaft: alt.dauerhaft, zuletzt: t0 }));
  const jetzt = neu();
  jetzt.dauerhaft.segen = 50; // z. B. nach einem Prestige: Segen gutgeschrieben
  s.setItem('idlechurch_dauerhaft', JSON.stringify(jetzt.dauerhaft));
  s.setItem('idlechurch_lauf', '{kaputt');
  s.setItem('idlechurch_zuletzt', String(t0 + 30000));
  const r = laden(MINISTRIES, s);
  assert.equal(r.wiederhergestellt, true);
  assert.equal(r.lauf.spenden, 111);
  assert.equal(r.dauerhaft.segen, 10, 'Dauerhaft passend zum Lauf aus der Sicherung (vorher 50 + alter Lauf)');
  assert.equal(r.zuletzt, t0 + 30000, 'Zeitstempel nicht rückwärts');
});

// ---------- B14: Vorladen nur vorhandene Bilder ----------
import { vorhandene } from '../js/system/vorladen.js';
test('0.36.0 B14: Vorladen überspringt Bilder, die es laut dateien.json nicht gibt', () => {
  const bekannt = new Set(['assets/a.webp', 'assets/b.webp']);
  assert.deepEqual(vorhandene(['assets/a.webp', './assets/b.webp', 'assets/fehlt.webp'], bekannt), ['assets/a.webp', './assets/b.webp']);
  assert.deepEqual(vorhandene(['assets/fehlt.webp'], null), ['assets/fehlt.webp'], 'ohne Liste (offline) alles wie bisher');
});
