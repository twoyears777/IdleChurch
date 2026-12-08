// Testlücken schließen: js/logik/zeiten.js (Prestige-Zeiten fürs Balancing) – Randfälle
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { neueZeiten, zeitenPruefen, zeitenStarten, zeitAktiv, zeitenAbschliessen } from '../js/logik/zeiten.js';

const T0 = 1_800_000_000_000;
const H = 3600 * 1000;
const stand = (zeiten, prestige = 2) => ({ prestige, zeiten });

test('neueZeiten: Standard ist voll, false für alte Spielstände', () => {
  assert.deepEqual(neueZeiten(), { start: 0, aktiv: 0, voll: true });
  assert.deepEqual(neueZeiten(false), { start: 0, aktiv: 0, voll: false });
});

test('zeitenPruefen: fehlend/kaputt → unvollständig; Text-Zahlen werden gewandelt, negativ → 0', () => {
  assert.deepEqual(zeitenPruefen(undefined), neueZeiten(false));
  assert.deepEqual(zeitenPruefen('x'), neueZeiten(false));
  assert.deepEqual(zeitenPruefen({ start: '5', aktiv: -3, voll: true }), { start: 5, aktiv: 0, voll: true });
  assert.equal(zeitenPruefen({ start: NaN, aktiv: Infinity, voll: 'ja' }).voll, false, 'voll nur bei echtem true');
  assert.equal(zeitenPruefen({ start: NaN, aktiv: Infinity }).aktiv, 0);
});

test('zeitenStarten: setzt nur eine fehlende Startzeit, überschreibt nie', () => {
  const d = stand(neueZeiten());
  zeitenStarten(d, T0);
  assert.equal(d.zeiten.start, T0);
  zeitenStarten(d, T0 + H);
  assert.equal(d.zeiten.start, T0);
});

test('zeitAktiv: addiert Sekunden, ignoriert negative/kaputte dt', () => {
  const d = stand(neueZeiten());
  zeitAktiv(d, 1);
  zeitAktiv(d, 0.5);
  zeitAktiv(d, -4);
  zeitAktiv(d, NaN);
  assert.equal(d.zeiten.aktiv, 1.5);
});

test('zeitenAbschliessen: gibt Stunden (2 Nachkommastellen) zurück und beginnt neu', () => {
  const d = stand({ start: T0, aktiv: 1800, voll: true }, 4);
  const e = zeitenAbschliessen(d, T0 + 2 * H);
  assert.deepEqual(e, { nummer: 4, echtzeitH: 2, aktivH: 0.5 });
  assert.deepEqual(d.zeiten, { start: T0 + 2 * H, aktiv: 0, voll: true });
});

test('zeitenAbschliessen: aktive Zeit wird auf die Echtzeit begrenzt', () => {
  const d = stand({ start: T0, aktiv: 10 * 3600, voll: true });
  assert.equal(zeitenAbschliessen(d, T0 + H).aktivH, 1);
});

test('zeitenAbschliessen: unvollständige Messung oder ohne Start → null, danach trotzdem voll', () => {
  const a = stand({ start: T0, aktiv: 100, voll: false });
  assert.equal(zeitenAbschliessen(a, T0 + H), null);
  assert.equal(a.zeiten.voll, true);
  const b = stand(neueZeiten());
  assert.equal(zeitenAbschliessen(b, T0), null);
  assert.equal(b.zeiten.start, T0);
});

test('zeitenAbschliessen: Uhr zurückgestellt → Echtzeit 0, aktive Zeit bleibt gedeckelt', () => {
  const d = stand({ start: T0, aktiv: 3600, voll: true });
  const e = zeitenAbschliessen(d, T0 - H);
  assert.equal(e.echtzeitH, 0);
  assert.equal(e.aktivH, 1, 'bei Echtzeit 0 fällt die Deckelung auf die aktive Zeit zurück');
});
