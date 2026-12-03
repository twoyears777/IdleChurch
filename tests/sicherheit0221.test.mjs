// 0.22.1 Sicherheits-Check: manipulierte/kaputte Spielstände dürfen das Spiel nicht dauerhaft lahmlegen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { laden, speichern, neuerLauf, neuDauerhaft, ergaenzen } from '../js/logik/speicher.js';
import { verfuegbareMinistries } from '../js/logik/plaetze.js';
import { saeen } from './hilfen.mjs';
const zufall = saeen(); // fester Seed: Tests hängen nicht vom echten Zufall ab

function attrappe() {
  const d = new Map();
  return { getItem: (k) => (d.has(k) ? d.get(k) : null), setItem: (k, v) => d.set(k, String(v)), removeItem: (k) => d.delete(k) };
}
function neu() {
  const dauerhaft = neuDauerhaft(MINISTRIES);
  const lauf = neuerLauf(verfuegbareMinistries(MINISTRIES, dauerhaft));
  ergaenzen(lauf, dauerhaft, MINISTRIES);
  return { lauf, dauerhaft };
}

test('Falsche Typen im Spielstand (Text statt Objekt) lassen den Start nicht abstürzen', () => {
  const s = attrappe();
  const z = neu();
  speichern(z, 1000, s);
  const d = JSON.parse(s.getItem('idlechurch_dauerhaft'));
  d.karten = 'abc'; d.mitarbeiter = 'xyz';
  s.setItem('idlechurch_dauerhaft', JSON.stringify(d));
  const l = JSON.parse(s.getItem('idlechurch_lauf'));
  l.ministries = 'kaputt';
  s.setItem('idlechurch_lauf', JSON.stringify(l));
  const g = laden(MINISTRIES, s);
  assert.equal(typeof g.dauerhaft.karten, 'object');
  assert.equal(typeof g.lauf.ministries, 'object');
});

test('Kartenwert null oder Zahl wird repariert', () => {
  const s = attrappe();
  const z = neu();
  speichern(z, 1000, s);
  const d = JSON.parse(s.getItem('idlechurch_dauerhaft'));
  const [a, b] = Object.keys(d.karten);
  d.karten[a] = null; d.karten[b] = 5;
  s.setItem('idlechurch_dauerhaft', JSON.stringify(d));
  const g = laden(MINISTRIES, s);
  assert.ok(g.dauerhaft.karten[a].level >= 1);
  assert.ok(g.dauerhaft.karten[b].level >= 1);
});

test('__proto__ im Spielstand verändert keine Objekte', () => {
  const s = attrappe();
  s.setItem('idlechurch_dauerhaft', '{"__proto__":{"boese":1},"karten":{"__proto__":{"boese":2}},"segen":3}');
  s.setItem('idlechurch_lauf', '{"__proto__":{"boese":3}}');
  laden(MINISTRIES, s);
  assert.equal({}.boese, undefined);
});
