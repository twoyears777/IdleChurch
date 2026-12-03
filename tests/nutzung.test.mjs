// Nutzungsdaten (ab 0.25.0): Summen, Meilensteine, Puffer, Schalter. Ausführen: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  neueNutzung, nutzungPruefen, nutzungLaden, nutzungSpeichern, nutzungBeginnen, nutzungMessen, nutzungAbgleichen,
  nutzungBuchen, nutzungSitzung, nutzungPaket, nutzungErledigt, nutzungUmschalten, quelleFuer, stufeFuer, GRENZEN,
} from '../js/logik/nutzung.js';
import { neuDauerhaft, neuerLauf } from '../js/logik/speicher.js';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { saeen } from './hilfen.mjs';
const zufall = saeen(); // fester Seed: Tests hängen nicht vom echten Zufall ab

function spiel() {
  const lauf = neuerLauf(MINISTRIES);
  const dauerhaft = neuDauerhaft(MINISTRIES);
  dauerhaft.zeiten = { start: 1000, aktiv: 125, voll: true };
  return { lauf, dauerhaft };
}
const speicher = () => { const d = {}; return { getItem: (k) => d[k] ?? null, setItem: (k, v) => { d[k] = v; }, d }; };

test('Aktion wird als Quelle/Senke je Währung gezählt, Einkommen dazwischen extra', () => {
  const z = spiel(); const n = neueNutzung(); nutzungBeginnen(n, z);
  z.lauf.spenden = 500; // Spielschleife ohne Aktion
  nutzungMessen(n, z, 'truhen', () => { z.dauerhaft.segen -= 30; z.lauf.spenden += 20; });
  nutzungMessen(n, z, 'korb', () => { z.dauerhaft.segen += 10; });
  nutzungMessen(n, z, 'korb', () => { z.dauerhaft.segen += 5; });
  assert.deepEqual(n.summen['spenden|einkommen|1'], [500, 1]);
  assert.deepEqual(n.summen['segen|truhen|-1'], [30, 1]);
  assert.deepEqual(n.summen['spenden|truhen|1'], [20, 1]);
  assert.deepEqual(n.summen['segen|korb|1'], [15, 2]);
});

test('Karten: neue Karten sind Quelle, Level-Aufstieg ist Senke', () => {
  const z = spiel(); const n = neueNutzung(); nutzungBeginnen(n, z);
  const id = z.lauf.plaetze[0];
  nutzungMessen(n, z, 'daniel', () => { z.dauerhaft.karten[id].anzahl += 4; });
  nutzungMessen(n, z, 'kartenlevel', () => { z.dauerhaft.karten[id].anzahl -= 3; });
  assert.deepEqual(n.summen['karten|daniel|1'], [4, 1]);
  assert.deepEqual(n.summen['karten|kartenlevel|-1'], [3, 1]);
});

test('direkt gebuchte Senke (Karten-Shop) wird nicht doppelt gezählt', () => {
  const z = spiel(); z.dauerhaft.segen = 100; const n = neueNutzung(); nutzungBeginnen(n, z);
  nutzungMessen(n, z, 'kartenshop', () => { z.dauerhaft.segen -= 40; nutzungBuchen(n, 'segen', 'kartenshop', -40); });
  nutzungAbgleichen(n, z);
  assert.deepEqual(n.summen, { 'segen|kartenshop|-1': [40, 1] });
  assert.equal(quelleFuer('kartenshopKaufen'), 'kartenshop');
  assert.equal(quelleFuer('NeueAktion!'), 'neueaktion');
});

test('verschachtelte Aktionen werden nur außen gezählt', () => {
  const z = spiel(); const n = neueNutzung(); nutzungBeginnen(n, z);
  nutzungMessen(n, z, 'aussen', () => nutzungMessen(n, z, 'innen', () => { z.dauerhaft.segen += 7; }));
  assert.deepEqual(n.summen, { 'segen|aussen|1': [7, 1] });
});

test('Meilensteine: erster Bau je Platz mit Zeit seit Laufbeginn, Prestige ohne doppelte Zeiten', () => {
  const z = spiel(); const n = neueNutzung(); nutzungBeginnen(n, z);
  const id = z.lauf.plaetze[1];
  nutzungMessen(n, z, 'bauen', () => { z.lauf.ministries[id].stufe = 1; }, 1000 + 600000);
  assert.deepEqual(n.meilensteine[0], { art: 'bau', ziel: id, platz: 2, aktiv: 130, echt: 600, segen: 0, karten: 0 });
  nutzungMessen(n, z, 'bauen', () => { z.lauf.ministries[id].stufe = 2; });
  assert.equal(n.meilensteine.length, 1); // nur der erste Kauf
  z.lauf.spenden = 1e9; nutzungAbgleichen(n, z);
  // ab 0.33.0: Aktion „prestige“ ohne ausgeführten Prestige (nur Animation gestartet) zählt nicht
  nutzungMessen(n, z, 'prestige', () => {});
  assert.equal(n.meilensteine.length, 1);
  nutzungMessen(n, z, 'prestige', () => { z.lauf = neuerLauf(MINISTRIES); z.dauerhaft.segen += 50; z.dauerhaft.prestige = (z.dauerhaft.prestige || 0) + 1; });
  assert.equal(n.meilensteine.length, 2); // genau ein Meilenstein pro Prestige
  const p = n.meilensteine[1];
  assert.equal(p.art, 'prestige'); assert.equal(p.segen, 50); assert.equal(p.platz, 2); assert.equal(p.aktiv, 0);
  assert.equal(n.summen['spenden|prestige|-1'], undefined); // Neustart ist keine Senke
});

test('Paket: Version und grobe Stufe, danach leer; Puffer begrenzt', () => {
  const z = spiel(); const n = neueNutzung(); nutzungBeginnen(n, z);
  assert.equal(nutzungPaket(n, '0.25.0', 0), null); // nichts gesammelt
  nutzungBuchen(n, 'segen', 'korb', 5); nutzungSitzung(n, 123);
  const p = nutzungPaket(n, '0.25.0', 7);
  assert.equal(p.p_stufe, 5); assert.deepEqual(p.p_sitzungen, [120]);
  assert.deepEqual(p.p_summen, [{ w: 'segen', q: 'korb', r: 1, b: 5, a: 1 }]);
  assert.ok(!('kennung' in p)); // keine Geräte-ID
  assert.deepEqual(n.summen, {}); assert.equal(n.puffer.length, 1);
  for (let i = 0; i < 30; i++) { nutzungBuchen(n, 'segen', 'korb', 1); nutzungPaket(n, '0.25.0', 0); }
  assert.equal(n.puffer.length, GRENZEN.puffer);
  assert.deepEqual([0, 1, 4, 9, 10, 999].map(stufeFuer), [0, 1, 3, 5, 10, 50]);
  assert.ok(nutzungErledigt({ ok: true })); assert.ok(nutzungErledigt({ fehler: 'wert' }));
  assert.ok(!nutzungErledigt({ fehler: 'zu_oft' })); assert.ok(!nutzungErledigt(null));
});

test('Puffer bleibt offline gespeichert und wird wieder gelesen', () => {
  const s = speicher(); const z = spiel(); const n = nutzungLaden(s); nutzungBeginnen(n, z);
  nutzungBuchen(n, 'spenden', 'stufen', -99); nutzungPaket(n, '0.25.0', 1); nutzungSpeichern(n, s);
  const neu = nutzungLaden(s);
  assert.equal(neu.an, true); assert.equal(neu.puffer.length, 1); assert.equal(neu.puffer[0].p_summen[0].b, 99);
});

test('Schalter aus: nichts gesammelt, nichts gepackt, Puffer gelöscht; bleibt aus', () => {
  const s = speicher(); const z = spiel(); const n = neueNutzung(); nutzungBeginnen(n, z);
  nutzungBuchen(n, 'segen', 'korb', 5); nutzungPaket(n, '0.25.0', 0);
  nutzungUmschalten(n, z, false);
  assert.equal(n.puffer.length, 0);
  nutzungMessen(n, z, 'korb', () => { z.dauerhaft.segen += 5; z.lauf.ministries[z.lauf.plaetze[1]].stufe = 1; });
  nutzungBuchen(n, 'segen', 'kartenshop', -3); nutzungSitzung(n, 60);
  assert.deepEqual(n.summen, {}); assert.deepEqual(n.meilensteine, []); assert.deepEqual(n.sitzungen, []);
  assert.equal(nutzungPaket(n, '0.25.0', 0), null);
  nutzungSpeichern(n, s);
  assert.equal(nutzungLaden(s).an, false);
  nutzungUmschalten(n, z, true);
  nutzungMessen(n, z, 'korb', () => { z.dauerhaft.segen += 2; });
  assert.deepEqual(n.summen, { 'segen|korb|1': [2, 1] }); // nach dem Einschalten zählt nur Neues
});

test('alter Spielstand/Gerät ohne Eintrag oder mit Kaputtem: Standard an, leer', () => {
  assert.deepEqual(nutzungLaden(speicher()), neueNutzung());
  assert.deepEqual(nutzungPruefen('quatsch'), neueNutzung());
  const n = nutzungPruefen({ summen: { 'segen|korb|1': [3, 1], 'gold|x|1': [1, 1], 'segen|BÖSE|1': [1, 1] }, puffer: 'x' });
  assert.equal(n.an, true); assert.deepEqual(n.summen, { 'segen|korb|1': [3, 1] }); assert.deepEqual(n.puffer, []);
  const s = speicher(); s.setItem('idlechurch_nutzung', '{kaputt');
  assert.deepEqual(nutzungLaden(s), neueNutzung());
});
