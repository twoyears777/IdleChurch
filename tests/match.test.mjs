// Match-Spiel in der Wüste (ab 1.26.0): Regeln, Gleichheit (gleiche Saat = gleiche Runde), Bilanz, Schalter.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { MATCH } from '../js/inhalte/match.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { SCHALTER } from '../js/inhalte/schalter.js';
import { SOUNDS } from '../design/klang.js';
import {
  matchNeu, matchSchritt, matchBot, matchBotKoennen, matchBesetzung, matchSumme, botKoennenNach, sieht, zielen, richtungVon, kraftMax, sturmRadius, LEER, RX, RY,
} from '../js/logik/match.js';
import { matchStandPruefen, matchStandLesen, matchStandSchreiben, matchRundeZaehlen } from '../js/logik/matchstand.js';
import { punktUmrechnen } from '../js/system/matchsteuerung.js';

const lies = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const T = MATCH.takt;
function runde(saat, koennen = 0.5, beiSchritt = () => {}, w = MATCH) {
  const z = matchNeu(saat, matchBesetzung('mose', w), w), k = matchBotKoennen(z, koennen);
  while (!z.ende && z.t < 200 * T) { matchSchritt(z, z.p.map((_, i) => matchBot(z, i, i ? k[i] : koennen))); beiSchritt(z); }
  return z;
}
// Zwei Figuren gezielt hinstellen, Ruhezeit vorbei, kein Manna im Weg
function duell(abstand, arten = ['paulus', 'mose']) {
  const z = matchNeu(5, arten);
  z.t = MATCH.ruheSek * T + 1; z.manna = [];
  Object.assign(z.p[0], { x: 9, y: 7, kraft: 100 }); Object.assign(z.p[1], { x: 9 + abstand, y: 7, kraft: 100 });
  return z;
}
const warten = (z, n, eingabe = LEER) => { for (let i = 0; i < n; i++) { z.manna = []; matchSchritt(z, [eingabe, LEER]); } };

test('gleiche Saat und gleiche Eingaben ergeben genau dieselbe Runde', () => {
  for (const saat of [1, 77, 4242]) assert.equal(matchSumme(runde(saat)), matchSumme(runde(saat)));
  assert.notEqual(matchSumme(runde(1)), matchSumme(runde(2)));
});

test('der Kern nutzt keine Rechenfunktionen, die je Browser verschieden runden, und nichts von außen', () => {
  const code = lies('js/logik/match.js').replace(/\/\/.*$/gm, '');
  assert.doesNotMatch(code, /Math\.(sin|cos|tan|atan2?|asin|acos|hypot|pow|exp|log|cbrt|random)\b|\*\*|Date\.|performance\./);
});

test('jede Runde hat genau einen Sieger, jeder Platz kommt einmal vor, und sie dauert nie ewig', () => {
  for (let s = 1; s <= 60; s++) {
    const z = runde(s * 31);
    assert.ok(z.ende, 'Runde ' + s + ' endet');
    assert.deepEqual(z.p.map((p) => p.platz).sort(), [1, 2, 3, 4]);
    assert.ok(z.t / T <= MATCH.sturm.zuSek + 15, `Runde ${s}: ${z.t / T} s`);
  }
});

test('Positionen liegen auf dem Raster, in der Karte und nie in einem Felsen', () => {
  runde(9, 0.5, (z) => {
    for (const p of z.p) {
      assert.equal(p.x * 256, Math.round(p.x * 256)); assert.equal(p.y * 256, Math.round(p.y * 256));
      assert.ok(p.x >= 0.5 && p.x <= MATCH.feld - 0.5 && p.y >= 0.5 && p.y <= MATCH.feld - 0.5);
      for (const [x, y, r] of MATCH.felsen) assert.ok(Math.hypot(p.x - x, p.y - y) > r + MATCH.koerper - 0.02);
    }
  });
});

test('alle starten gleich stark und gleich weit von der Mitte, das Kartenlevel zählt nicht', () => {
  const z = matchNeu(3, matchBesetzung('paulus'));
  assert.equal(z.p.length, MATCH.figurenAnzahl);
  assert.equal(z.p[0].art, 'paulus');
  for (const p of z.p) { assert.equal(p.kraft, 100); assert.equal(p.manna, 0); assert.ok(Math.abs(Math.hypot(p.x - 12, p.y - 12) - MATCH.feld * MATCH.start) < 0.1); }
  assert.doesNotMatch(lies('js/logik/match.js') + lies('js/match.js'), /karten(Level|Bonus)|aktivesLevel|speicher\.js/);
});

test('ruhiger Anfang: vorher fliegt kein Schuss', () => {
  const z = matchNeu(4, matchBesetzung('mose'));
  for (let i = 0; i < MATCH.ruheSek * T; i++) { matchSchritt(z, z.p.map(() => ({ ...LEER, feuer: 2 }))); assert.equal(z.g.length, 0); }
  matchSchritt(z, z.p.map(() => ({ ...LEER, feuer: 2 })));
  assert.equal(z.g.length, 4);
});

test('Manna macht stärker: mehr Kraft und mehr Wucht, höchstens bis zur Grenze', () => {
  const z = duell(4);
  z.manna = [{ id: 1, x: 9, y: 7, ab: 0 }];
  matchSchritt(z, [LEER, LEER]);
  assert.equal(z.p[0].manna, 1); assert.ok(Math.abs(kraftMax(z.p[0]) - 110) < 1e-9); assert.ok(Math.abs(z.p[0].kraft - 110) < 1e-9);
  matchSchritt(z, [{ ...LEER, feuer: 2 }, LEER]);
  assert.ok(Math.abs(z.g[0].wucht - MATCH.figuren.paulus.wucht * 1.1) < 1e-9);
  z.p[0].manna = MATCH.manna.hoechstens; z.manna = [{ id: 2, x: z.p[0].x, y: z.p[0].y, ab: 0 }];
  matchSchritt(z, [LEER, LEER]);
  assert.equal(z.p[0].manna, MATCH.manna.hoechstens);
});

test('liegt Manna zwischen zweien, bekommt es der Nähere – egal in welcher Reihenfolge', () => {
  for (const naeher of [0, 1]) {
    const z = duell(0.9);
    z.manna = [{ id: 1, x: z.p[naeher].x + (naeher ? -0.3 : 0.3), y: 7, ab: 0 }];
    matchSchritt(z, [LEER, LEER]);
    assert.equal(z.p[naeher].manna, 1); assert.equal(z.p[1 - naeher].manna, 0);
  }
});

test('Antippen zielt auf den nächsten Gegner, beim genauen Zielen hilft das Spiel nur ein kleines Stück', () => {
  const z = duell(3);
  matchSchritt(z, [{ ...LEER, feuer: 2 }, LEER]); warten(z, 20);
  assert.ok(z.p[1].kraft < 100);
  const knapp = duell(3); matchSchritt(knapp, [{ ...LEER, feuer: 1, ziel: 10 }, LEER]);
  assert.equal(knapp.g[0].q, 0);
  const daneben = duell(3); matchSchritt(daneben, [{ ...LEER, feuer: 1, ziel: 40 }, LEER]);
  assert.equal(daneben.g[0].q, 40);
});

test('Vorrat: drei Angriffe, dann muss nachgeladen werden', () => {
  const z = duell(12);
  let schuesse = 0;
  for (let i = 0; i < 3 * T; i++) { z.manna = []; matchSchritt(z, [{ ...LEER, feuer: 2 }, LEER]); schuesse += z.ereignisse.filter((e) => e.art === 'schuss').length; }
  assert.equal(schuesse, 4); // 3 aus dem Vorrat + 1 nachgeladen in 3 Sekunden
});

test('Spezialfähigkeit erst nach genug Treffern; das Zelt fängt vier Schüsse ab und ist dann weg', () => {
  const z = duell(3, ['paulus', 'paulus']);
  matchSchritt(z, [{ ...LEER, spezial: 1, ziel: 0 }, LEER]);
  assert.equal(z.bauten.length, 0);
  z.p[0].spezial = MATCH.spezial.treffer;
  matchSchritt(z, [{ ...LEER, spezial: 1, ziel: 0 }, LEER]);
  assert.equal(z.bauten.length, 1); assert.equal(z.p[0].spezial, 0);
  let ab = 0;
  for (let i = 0; i < 6.5 * T && z.bauten.length; i++) { z.manna = []; z.p[1].vorrat = 3; matchSchritt(z, [LEER, { ...LEER, feuer: 1, ziel: 128 }]); ab += z.ereignisse.filter((e) => e.art === 'abgefangen').length; if (z.bauten.length) assert.equal(z.p[0].kraft, 100); }
  assert.equal(ab, MATCH.spezial.zelt.haelt);
});

test('die Wasserwand lässt eigene Schüsse durch und hält Gegner auf', () => {
  const z = duell(4.5, ['mose', 'mose']);
  z.p[0].spezial = MATCH.spezial.treffer;
  matchSchritt(z, [{ ...LEER, spezial: 1, ziel: 0 }, LEER]);
  assert.equal(z.bauten.length, MATCH.spezial.wasserwand.saeulen);
  for (let i = 0; i < 2 * T; i++) { z.manna = []; matchSchritt(z, [LEER, { ...LEER, lauf: 7, richtung: 128 }]); }
  assert.ok(z.p[1].x > z.bauten[2].x, 'Gegner bleibt hinter der Wand');
  matchSchritt(z, [{ ...LEER, feuer: 1, ziel: 0 }, LEER]);
  assert.ok(z.g.length === 1); for (let i = 0; i < 14; i++) matchSchritt(z, [LEER, LEER]);
  assert.ok(z.p[1].kraft < 100);
});

test('im Busch sieht man dich nur aus der Nähe oder direkt nach einem Angriff', () => {
  const z = duell(6), [bx, by] = MATCH.buesche[0];
  Object.assign(z.p[1], { x: bx, y: by }); Object.assign(z.p[0], { x: bx - 4, y: by });
  assert.equal(sieht(z, 0, 1), false); assert.equal(zielen(z, 0, 99), 99);
  z.p[1].zuletzt = z.t; assert.equal(sieht(z, 0, 1), true);
  z.p[1].zuletzt = -999; z.p[0].x = bx - 1.5; assert.equal(sieht(z, 0, 1), true);
});

test('kippen zwei gleichzeitig um, entscheidet die Restkraft und nicht die Platznummer', () => {
  for (const besser of [0, 1]) {
    const z = duell(4); z.p[besser].kraft = 0.5; z.p[1 - besser].kraft = 0.1;
    z.t = MATCH.sturm.zuSek * T; z.p.forEach((p) => { p.ruhe = 0; });
    matchSchritt(z, [LEER, LEER]);
    assert.ok(z.ende); assert.equal(z.p[besser].platz, 1); assert.equal(z.p[1 - besser].platz, 2);
  }
});

test('der Sandsturm wird immer kleiner und schließt ganz', () => {
  const z = matchNeu(1, matchBesetzung('mose'));
  let vorher = Infinity;
  for (let s = 0; s <= MATCH.sturm.zuSek; s += 2) { const r = sturmRadius(z, s * T); assert.ok(r <= vorher); vorher = r; }
  assert.equal(vorher, 0);
  assert.ok(sturmRadius(z, 0) > MATCH.feld * 0.7, 'am Anfang steht niemand im Sturm');
});

test('Richtungstabelle: gleichmäßig rund, 0 = rechts, 64 = unten', () => {
  assert.equal(RX[0], 1); assert.equal(RY[64], 1); assert.equal(RX[128], -1);
  for (let i = 0; i < 256; i++) { assert.ok(Math.abs(RX[i] * RX[i] + RY[i] * RY[i] - 1) < 1e-4); assert.equal(richtungVon(RX[i], RY[i]), i); }
});

test('beide Figuren sind ungefähr gleich stark, und kein Platz ist im Vorteil', () => {
  const siege = {}, sitz = [0, 0, 0, 0]; const n = 500;
  for (let s = 1; s <= n; s++) { const z = runde(s * 7919); const i = z.p.findIndex((p) => p.platz === 1); siege[z.p[i].art] = (siege[z.p[i].art] || 0) + 1; sitz[i]++; }
  for (const a of Object.keys(MATCH.figuren)) assert.ok(siege[a] / n > 0.38 && siege[a] / n < 0.62, `${a}: ${siege[a]} von ${n}`);
});

test('Bots werden nach Siegen schwerer, nach letzten Plätzen leichter – in Grenzen', () => {
  const b = MATCH.bots;
  assert.ok(botKoennenNach(0.5, 1) > 0.5 && botKoennenNach(0.5, 4) < 0.5);
  let k = b.start; for (let i = 0; i < 60; i++) k = botKoennenNach(k, 1); assert.equal(k, b.schwer);
  for (let i = 0; i < 60; i++) k = botKoennenNach(k, 4); assert.equal(k, b.leicht);
  assert.equal(botKoennenNach(NaN, 2), b.start + b.jePlatz[1]);
});

test('Bilanz: kaputte und fremde Werte schaden nicht, Runden werden richtig gezählt', () => {
  const leer = { runden: 0, siege: 0, koennen: MATCH.bots.start, figur: 'mose' };
  for (const roh of [null, 3, 'x', [], {}, { runden: -1, siege: 'a', koennen: Infinity, figur: '__proto__' }]) assert.deepEqual(matchStandPruefen(roh), leer);
  assert.equal(matchStandPruefen({ runden: 2, siege: 9 }).siege, 2);
  const daten = {}, speicher = { getItem: (k) => daten[k] ?? null, setItem: (k, v) => { daten[k] = v; } };
  const s = matchRundeZaehlen(matchRundeZaehlen(leer, 1), 3);
  assert.equal(s.runden, 2); assert.equal(s.siege, 1);
  assert.ok(matchStandSchreiben(s, speicher)); assert.deepEqual(matchStandLesen(speicher), s); assert.deepEqual(Object.keys(daten), ['idlechurch_match']);
  daten.idlechurch_match = '{kaputt'; assert.deepEqual(matchStandLesen(speicher), leer);
});

test('gedrehte Bühne: Fingerpunkte werden richtig umgerechnet', () => {
  assert.deepEqual(punktUmrechnen(10, 20, false, 390), [10, 20]);
  assert.deepEqual(punktUmrechnen(390, 0, true, 390), [0, 0]); // oben rechts am Handy = oben links auf der Bühne
  assert.deepEqual(punktUmrechnen(0, 844, true, 390), [844, 390]);
});

test('nur mit Schalter: Voreinstellung aus, eigener Modus, Hauptspiel lädt nur den Knopf', () => {
  assert.equal(SCHALTER.voreinstellung.match, false);
  assert.match(lies('js/start.js'), /import\('\.\/match\.js'\)/);
  const main = lies('js/main.js');
  assert.match(main, /matchKnopfZeigen\(matchKnopf, schalterAn\('match'\)\)/);
  assert.doesNotMatch(main, /logik\/match|ansicht\/match\.js|matchmenue/);
});

test('Texte, Bilder und Klänge sind vollständig; Bots heißen offen „Bot“', () => {
  for (const id of Object.keys(MATCH.figuren)) {
    for (const feld of ['name', 'angriff', 'spezial']) assert.ok(TEXTE.match.figuren[id][feld]);
    assert.ok(MATCH.spezial[MATCH.figuren[id].spezial]);
  }
  assert.ok(TEXTE.match.bots.length >= MATCH.figurenAnzahl - 1);
  for (const n of TEXTE.match.bots) assert.match(n, /^Bot /);
  const code = lies('js/match.js');
  for (const n of code.match(/const BILDER = \[(.*?)\]/s)[1].match(/[\w-]+(?=')/g)) assert.ok(existsSync(new URL(`../assets/match/${n}.webp`, import.meta.url)), n);
  for (const n of new Set(code.match(/'match[A-Z]\w+'/g))) assert.ok(SOUNDS[n.slice(1, -1)], n);
});
