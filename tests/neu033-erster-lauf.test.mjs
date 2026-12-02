// Tests für 0.33.0 (Balancing-Chat, Wunsch Lukas): Rabatt im allerersten Durchlauf, Schwierigkeit pro Prestige = 1. Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { PLAETZE } from '../js/inhalte/plaetze.js';
import { REGELN } from '../js/inhalte/regeln.js';
import { neuerLauf, neuDauerhaft, ergaenzen } from '../js/logik/speicher.js';
import { aktiveMinistries, ersterLaufFaktor } from '../js/logik/plaetze.js';
import { kostenFaktor } from '../js/logik/formeln.js';

const neu = () => {
  const z = { lauf: neuerLauf(MINISTRIES, MINISTRIES.slice(0, PLAETZE.length).map((m) => m.id)), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES);
  return z;
};

test('Erster Durchlauf: Bauen, Stufen und AUTO kosten nur den Anteil aus den Regeln, nach dem 1. Prestige wieder alles', () => {
  const f = REGELN.ersterLaufKostenFaktor;
  assert.ok(f > 0 && f <= 1);
  const z = neu();
  assert.equal(ersterLaufFaktor(z), f);
  const erst = aktiveMinistries(z).map((m) => [m.freischaltKosten, m.basisKosten, m.automatisierenKosten]);
  z.dauerhaft.prestige = 1;
  assert.equal(ersterLaufFaktor(z), 1);
  const danach = aktiveMinistries(z).map((m) => [m.freischaltKosten, m.basisKosten, m.automatisierenKosten]);
  danach.forEach((d, i) => d.forEach((wert, j) => assert.ok(Math.abs(erst[i][j] - wert * f) <= Math.abs(wert) * 1e-9, `Platz ${i + 1}`)));
  // Ertrag und Dauer bleiben gleich
  z.dauerhaft.prestige = 0;
  const a = aktiveMinistries(z)[1];
  z.dauerhaft.prestige = 1;
  const b = aktiveMinistries(z)[1];
  assert.equal(a.basisErtrag, b.basisErtrag);
  assert.equal(a.durchlaufSek, b.durchlaufSek);
});

test('Erster Durchlauf: eigene Ministry-Liste (Event-Lauf) bekommt keinen Rabatt', () => {
  const z = neu();
  const eigene = MINISTRIES.map((m) => ({ ...m }));
  const m = aktiveMinistries(z, eigene)[1];
  assert.equal(m.basisKosten, PLAETZE[1].basisKosten);
});

test('Schwierigkeit pro Prestige: Hochzahl 1 – Kostenfaktor = Kartenstärke', () => {
  assert.equal(REGELN.kostenStaerkeHochzahl, 1);
  assert.equal(kostenFaktor(3), 3);
  assert.equal(kostenFaktor(0.5), 1);
});
