// Match-Spiel in der Wüste (ab 1.26.0): Regeln, Gleichheit (gleiche Saat = gleiche Runde), Bilanz, Schalter.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { MATCH } from '../js/inhalte/match.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { SCHALTER } from '../js/inhalte/schalter.js';
import { SOUNDS } from '../design/klang.js';
import {
  matchNeu, matchSchritt, matchBot, matchBotKoennen, matchBesetzung, matchSumme, botKoennenNach, sieht, zielen, schussZiel, richtungVon, groesse, reichweite, spezialOrte, sturmRadius, finale, LEER, RX, RY,
} from '../js/logik/match.js';
import { matchStandPruefen, matchStandLesen, matchStandSchreiben, matchRundeZaehlen, matchRundeLaeuft, matchAbbruchZaehlen } from '../js/logik/matchstand.js';
import { ansagenReihe, RANG } from '../js/logik/matchansagen.js';
import { netzLesen } from '../js/ansicht/matchgl.js';
import { punktUmrechnen, winkelGlaetten } from '../js/system/matchsteuerung.js';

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
  Object.assign(z.p[0], { x: 9, y: 7, manna: 5 }); Object.assign(z.p[1], { x: 9 + abstand, y: 7, manna: 5 });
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
    assert.ok(z.t / T <= MATCH.sturm.dichtAb + MATCH.sturm.dichtSek + 15, `Runde ${s}: ${z.t / T} s`);
  }
});

test('Positionen liegen auf dem Raster, in der Karte und nie in einem Felsen – auch Riesen und auch an Wasserwänden', () => {
  // Größe nach dem Laufen zählt: Wer in diesem Schritt noch wächst, wird im nächsten herausgeschoben
  for (const saat of [9, 10, 11, 12]) runde(saat, 0.5, (z) => {
    for (const p of z.p) {
      assert.equal(p.x * 256, Math.round(p.x * 256)); assert.equal(p.y * 256, Math.round(p.y * 256));
      assert.ok(p.x >= 0.5 && p.x <= MATCH.feld - 0.5 && p.y >= 0.5 && p.y <= MATCH.feld - 0.5);
      for (const [x, y, r] of MATCH.felsen) assert.ok(Math.hypot(p.x - x, p.y - y) > r + MATCH.koerper * MATCH.groesse.klein - 0.02);
    }
  });
});

test('alle starten gleich stark und gleich weit von der Mitte, das Kartenlevel zählt nicht', () => {
  const z = matchNeu(3, matchBesetzung('paulus'));
  assert.equal(z.p.length, MATCH.figurenAnzahl);
  assert.equal(z.p[0].art, 'paulus');
  for (const p of z.p) { assert.equal(p.manna, MATCH.manna.start); assert.equal(groesse(p), groesse(z.p[0])); assert.ok(Math.abs(Math.hypot(p.x - 12, p.y - 12) - MATCH.feld * MATCH.start) < 0.1); }
  assert.doesNotMatch(lies('js/logik/match.js') + lies('js/match.js'), /karten(Level|Bonus)|aktivesLevel|speicher\.js/);
});

test('ruhiger Anfang: vorher fliegt kein Schuss', () => {
  const z = matchNeu(4, matchBesetzung('mose'));
  for (let i = 0; i < MATCH.ruheSek * T; i++) { matchSchritt(z, z.p.map(() => ({ ...LEER, feuer: 2 }))); assert.equal(z.g.length, 0); }
  matchSchritt(z, z.p.map(() => ({ ...LEER, feuer: 2 })));
  assert.equal(z.g.length, 4);
});

test('Manna ist Größe: mehr Manna = größer, langsamer, weiter und breiter, höchstens bis zur Grenze', () => {
  const z = duell(4), G = MATCH.groesse, weg = (manna) => { const q = duell(12); q.p[0].manna = manna; matchSchritt(q, [{ ...LEER, lauf: 7, richtung: 64 }, LEER]); return q.p[0].y - 7; };
  z.manna = [{ id: 1, x: 9, y: 7, ab: 0, ox: null, oy: null }];
  matchSchritt(z, [LEER, LEER]);
  assert.equal(z.p[0].manna, 6); assert.equal(z.p[0].meist, 6); assert.ok(Math.abs(groesse(z.p[0]) - (G.klein + 6 * G.je)) < 1e-9);
  assert.ok(reichweite({ art: 'mose', manna: 14 }) > reichweite({ art: 'mose', manna: 3 }));
  assert.equal(groesse({ manna: 99 }), groesse({ manna: G.deckel }));
  assert.ok(weg(0) > weg(4) && weg(4) > weg(9) && weg(99) > 0, 'Riesen sind langsamer, stehen aber nie');
});

// Dritte Figur weit weg dazu, sonst ist schon Finale
const zuDritt = (z) => { z.p.push({ ...z.p[1], x: 21, y: 21 }); return z; };
test('ein Treffer kostet 1 + 30 %: die Hälfte fliegt kurz und liegt dann für alle da, der Rest zerfällt', () => {
  const z = zuDritt(duell(3)); z.p[1].manna = 10;
  matchSchritt(z, [{ ...LEER, feuer: 2 }, LEER, LEER]);
  while (z.p[1].manna === 10) { matchSchritt(z, [LEER, LEER, LEER]); assert.ok(z.t < 400); }
  assert.equal(z.p[1].manna, 6); const e = z.ereignisse.find((x) => x.art === 'treffer'); assert.equal(e.weg, 4); assert.equal(e.fliegt, 2);
  const raus = z.manna.filter((m) => m.ox !== null);
  assert.equal(raus.length, 2); for (const m of raus) assert.ok(m.ab > z.t);
});

test('Finale: zu zweit ist jeder Treffer endgültig, und es kommt kein Manna mehr nach', () => {
  const z = duell(3); assert.ok(finale(z)); assert.ok(!finale(zuDritt(duell(3)))); z.p[1].manna = 10;
  for (let i = 0; i < 12 * T; i++) { matchSchritt(z, [{ ...LEER, feuer: i % 40 ? 0 : 2 }, LEER]); assert.equal(z.manna.length, 0); if (z.ende) break; }
  assert.ok(z.p[1].manna < 6 && z.p[0].manna === 5);
});

test('wer erledigt wird, lässt Beute fallen, auch am Rand des Sturms immer drinnen', () => {
  const z = zuDritt(duell(3)); z.t = MATCH.sturm.zuSek * T; z.p[2].x = z.sturm.x; z.p[2].y = z.sturm.y; z.p[0].x = z.sturm.x - 5.6; z.p[0].y = z.sturm.y; z.p[1].x = z.sturm.x - 2.6; z.p[1].y = z.sturm.y;
  Object.assign(z.p[0], { manna: 0, schutz: 0 });
  while (!z.p[0].platz) { matchSchritt(z, [LEER, { ...LEER, feuer: 1, ziel: 128 }, LEER]); assert.ok(z.t < 60 * T); }
  assert.equal(z.p[1].ko, 1); const beute = z.manna.filter((m) => m.ox !== null);
  assert.equal(beute.length, MATCH.manna.beute); for (const m of beute) assert.ok(Math.hypot(m.x - z.sturm.x, m.y - z.sturm.y) <= MATCH.sturm.platz);
});

test('raus ist man erst beim Treffer ohne Manna, und nie mit zwei Treffern direkt hintereinander', () => {
  const z = duell(3), schiessen = () => { z.manna = []; z.p[0].vorrat = 3; matchSchritt(z, [{ ...LEER, feuer: 2 }, LEER]); };
  z.p[1].manna = 2; let leerAb = 0, raus = 0;
  for (let i = 0; i < 6 * T && !z.ende; i++) { schiessen(); if (!z.p[1].manna && !leerAb) leerAb = z.t; if (z.p[1].platz) raus = z.t; }
  assert.ok(leerAb && raus, 'erst leer, dann raus');
  assert.ok(raus - leerAb >= MATCH.manna.schutzSek * T, 'dazwischen kurz unverwundbar');
  assert.equal(z.p[0].platz, 1); assert.equal(z.p[0].ko, 1);
});

test('ab 10 Manna fällt von selbst welches herunter, darunter nicht', () => {
  const fallen = (manna) => { const z = duell(12); z.p[0].manna = manna; warten(z, 3.1 * T); return manna - z.p[0].manna; };
  assert.equal(fallen(MATCH.manna.faulAb), 0); assert.equal(fallen(20), 2);
});

test('im Sturm verliert man Manna, liegendes Manna verweht, und ohne Manna ist man raus', () => {
  const z = duell(12); z.t = MATCH.sturm.zuSek * T; z.manna = [{ id: 1, x: 20, y: 20, ab: 0, ox: null, oy: null }];
  z.p[0].manna = 3; z.p[1].manna = 9;
  matchSchritt(z, [LEER, LEER]); assert.equal(z.manna.length, 0); assert.ok(z.ereignisse.some((e) => e.art === 'verweht'));
  while (!z.ende) matchSchritt(z, [LEER, LEER]);
  assert.equal(z.p[1].platz, 1); assert.equal(z.p[1].ko, 0);
});

test('Manna geht nur dort verloren, wo es soll: Es verschwindet genau das, was beim Treffer zerfällt', () => {
  const z = matchNeu(8, matchBesetzung('mose')), alles = () => z.manna.length + z.p.reduce((s, p) => s + p.manna, 0);
  for (let i = 0; i < 18 * T; i++) { // vor dem Sturm: dazu kommt nur neues Manna vom Himmel und die Beute
    const vor = alles(); matchSchritt(z, z.p.map((_, k) => matchBot(z, k, 0.5)));
    const zahl = (art, f) => z.ereignisse.filter((e) => e.art === art).reduce((s, e) => s + f(e), 0), neu = alles() - vor + zahl('treffer', (e) => e.weg - e.fliegt) - zahl('ko', () => MATCH.manna.beute);
    assert.ok(neu >= 0 && neu <= 1, `Schritt ${z.t}: ${neu}`);
  }
});

test('liegt Manna zwischen zweien, bekommt es der Nähere – egal in welcher Reihenfolge', () => {
  for (const naeher of [0, 1]) {
    const z = duell(0.9);
    z.manna = [{ id: 1, x: z.p[naeher].x + (naeher ? -0.3 : 0.3), y: 7, ab: 0 }];
    matchSchritt(z, [LEER, LEER]);
    assert.equal(z.p[naeher].manna, 6); assert.equal(z.p[1 - naeher].manna, 5);
  }
});

test('Antippen zielt auf den nächsten Gegner, beim genauen Zielen hilft das Spiel nur ein kleines Stück', () => {
  const z = duell(3);
  matchSchritt(z, [{ ...LEER, feuer: 2 }, LEER]); warten(z, 20);
  assert.ok(z.p[1].manna < 5);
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
  for (let i = 0; i < 6.5 * T && z.bauten.length; i++) { z.manna = []; z.p[1].vorrat = 3; matchSchritt(z, [LEER, { ...LEER, feuer: 1, ziel: 128 }]); ab += z.ereignisse.filter((e) => e.art === 'abgefangen').length; if (z.bauten.length) assert.equal(z.p[0].manna, 5); }
  assert.equal(ab, MATCH.spezial.zelt.haelt);
});

test('die Wasserwand lässt eigene Schüsse durch und hält Gegner auf', () => {
  const z = duell(4.5, ['mose', 'mose']);
  z.p[0].spezial = MATCH.spezial.treffer; z.p[0].manna = 2;
  matchSchritt(z, [{ ...LEER, spezial: 1, ziel: 0 }, LEER]);
  assert.equal(z.bauten.length, MATCH.spezial.wasserwand.saeulen);
  for (let i = 0; i < 2 * T; i++) { z.manna = []; matchSchritt(z, [LEER, { ...LEER, lauf: 7, richtung: 128 }]); }
  assert.ok(z.p[1].x > z.bauten[2].x, 'Gegner bleibt hinter der Wand');
  matchSchritt(z, [{ ...LEER, feuer: 1, ziel: 0 }, LEER]);
  assert.ok(z.g.length === 1); for (let i = 0; i < 14; i++) matchSchritt(z, [LEER, LEER]);
  assert.ok(z.p[1].manna < 5);
});

test('Spezialfähigkeit landet nie in einem Felsen oder neben der Karte und verpufft nie ganz', () => {
  for (const art of ['mose', 'paulus']) for (const manna of [0, 5, 24]) for (let s = 0; s < 40; s++) {
    const z = duell(12, [art, 'mose']), p = z.p[0]; p.manna = manna;
    Object.assign(p, { x: 0.6 + (s * 7.3) % 22.8, y: 0.6 + (s * 3.1) % 22.8 }); matchSchritt(z, [LEER, LEER]); // schiebt ihn aus Felsen heraus
    for (let q = 0; q < 256; q += 16) {
      const orte = spezialOrte(z, 0, q);
      assert.ok(orte.length >= 1, `${art} ${p.x}/${p.y} Richtung ${q}: ${orte.length}`);
      for (const [x, y] of orte) { assert.ok(x > 0 && y > 0 && x < MATCH.feld && y < MATCH.feld); for (const [fx, fy, r] of MATCH.felsen) assert.ok(Math.hypot(x - fx, y - fy) > r - 0.31); }
    }
  }
});

test('eine Wasserwand auf jemandem neben einem Felsen drückt ihn nicht in den Felsen', () => {
  const [fx, fy, r] = MATCH.felsen[0];
  for (let q = 0; q < 256; q += 8) for (const manna of [0, 10, 24]) {
    const z = duell(12), p = z.p[1], halb = MATCH.koerper * groesse({ manna }); p.manna = manna;
    Object.assign(p, { x: fx + RX[q] * (r + halb + 0.05), y: fy + RY[q] * (r + halb + 0.05) });
    z.bauten = [{ id: 1, art: 'wasserwand', von: 0, x: p.x + RX[q] * 0.3, y: p.y + RY[q] * 0.3, r: 0.55, seit: z.t, bis: z.t + 90, haelt: 0 }];
    for (let i = 0; i < 20; i++) { z.manna = []; matchSchritt(z, [LEER, LEER]); assert.ok(Math.hypot(p.x - fx, p.y - fy) > r + halb - 0.02); }
  }
});

test('im Busch sieht man dich nur aus der Nähe oder direkt nach einem Angriff', () => {
  const z = duell(6), [bx, by] = MATCH.buesche[0];
  z.p[1].manna = 4;
  Object.assign(z.p[1], { x: bx, y: by }); Object.assign(z.p[0], { x: bx - 4, y: by });
  assert.equal(sieht(z, 0, 1), false); assert.equal(zielen(z, 0, 99), 99);
  z.p[1].zuletzt = z.t; assert.equal(sieht(z, 0, 1), true);
  z.p[1].zuletzt = -999; z.p[0].x = bx - 1.5; assert.equal(sieht(z, 0, 1), true);
  z.p[0].x = bx - 4; z.p[1].manna = 5; assert.equal(sieht(z, 0, 1), true, 'Riesen passen in keinen Busch');
});

test('fliegen zwei gleichzeitig raus, entscheiden die K.o. und nicht die Platznummer', () => {
  for (const besser of [0, 1]) {
    const z = duell(4); z.t = MATCH.sturm.zuSek * T;
    z.p.forEach((p, i) => { p.manna = 0; p.schutz = 0; p.sturm = 99; p.ko = i === besser ? 2 : 1; });
    matchSchritt(z, [LEER, LEER]);
    assert.ok(z.ende); assert.equal(z.p[besser].platz, 1); assert.equal(z.p[1 - besser].platz, 2);
  }
});

test('der Sandsturm wird immer kleiner, bleibt beim Kampfplatz stehen und schließt erst ganz spät', () => {
  const z = matchNeu(1, matchBesetzung('mose')), S = MATCH.sturm, r = (s) => sturmRadius(z, s * T);
  for (let s = 1; s <= 120; s++) assert.ok(r(s) <= r(s - 1));
  assert.ok(r(0) > MATCH.feld * 0.7, 'am Anfang steht niemand im Sturm');
  assert.equal(r(S.zuSek), S.platz); assert.equal(r(S.dichtAb - 1), S.platz); assert.equal(r(S.dichtAb + S.dichtSek), 0);
  assert.ok(S.platz >= 5, 'Platz zum Ausweichen (Wunsch Lukas 27.12.2026)');
  assert.ok(MATCH.feld / 2 - S.versatz >= S.platz, 'der Kampfplatz liegt ganz auf der Karte');
});

test('das Ende ist kein Mini-Kreis: Fast jede Runde ist vorbei, bevor der Sturm ganz dichtmacht', () => {
  let spaet = 0; for (let s = 1; s <= 200; s++) if (runde(s * 4241).t > MATCH.sturm.dichtAb * T) spaet++;
  assert.ok(spaet <= 4, `${spaet} von 200`);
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

test('Können zählt: gute Bots gewinnen oft, schwache selten – und Bots bleiben nirgends hängen', () => {
  const siege = (k, n = 160) => { let s = 0; for (let i = 1; i <= n; i++) { const z = matchNeu(i * 104729, matchBesetzung(i % 2 ? 'mose' : 'paulus')); while (!z.ende) matchSchritt(z, z.p.map((_, j) => matchBot(z, j, j ? 0.5 : k))); if (z.p[0].platz === 1) s++; } return s / n; };
  const schwach = siege(0.15), stark = siege(0.95);
  assert.ok(schwach < 0.2 && stark > 0.4, `${schwach} / ${stark}`);
  let fest = 0, alle = 0;
  for (let s = 1; s <= 60; s++) {
    let ort = null;
    runde(s * 131, 0.5, (z) => { if (!ort) ort = z.p.map((p) => ({ x: p.x, y: p.y, t: 0 })); z.p.forEach((p, i) => { if (p.platz || sturmRadius(z) < 2) return; alle++; const o = ort[i]; if (Math.hypot(p.x - o.x, p.y - o.y) > 0.5) ort[i] = { x: p.x, y: p.y, t: 0 }; else if (++o.t > 1.5 * T) fest++; }); });
  }
  assert.ok(fest / alle < 0.01, `${(fest / alle * 100).toFixed(2)} % der Zeit auf der Stelle`);
});

test('Bots werden nach Siegen schwerer, nach letzten Plätzen leichter – in Grenzen', () => {
  const b = MATCH.bots;
  assert.ok(botKoennenNach(0.5, 1) > 0.5 && botKoennenNach(0.5, 4) < 0.5);
  let k = b.start; for (let i = 0; i < 60; i++) k = botKoennenNach(k, 1); assert.equal(k, b.schwer);
  for (let i = 0; i < 60; i++) k = botKoennenNach(k, 4); assert.equal(k, b.leicht);
  assert.equal(botKoennenNach(NaN, 2), b.start + b.jePlatz[1]);
});

test('Bilanz: kaputte und fremde Werte schaden nicht, Runden werden richtig gezählt', () => {
  const leer = { runden: 0, siege: 0, koennen: MATCH.bots.start, figur: 'mose', offen: false };
  for (const roh of [null, 3, 'x', [], {}, { runden: -1, siege: 'a', koennen: Infinity, figur: '__proto__' }]) assert.deepEqual(matchStandPruefen(roh), leer);
  assert.equal(matchStandPruefen({ runden: 2, siege: 9 }).siege, 2);
  const daten = {}, speicher = { getItem: (k) => daten[k] ?? null, setItem: (k, v) => { daten[k] = v; } };
  const s = matchRundeZaehlen(matchRundeZaehlen(leer, 1), 3);
  assert.equal(s.runden, 2); assert.equal(s.siege, 1);
  assert.ok(matchStandSchreiben(s, speicher)); assert.deepEqual(matchStandLesen(speicher), s); assert.deepEqual(Object.keys(daten), ['idlechurch_match']);
  daten.idlechurch_match = '{kaputt'; assert.deepEqual(matchStandLesen(speicher), leer);
});

test('mitten in der Runde gegangen zählt als Runde ohne Sieg und macht die Bots nicht leichter', () => {
  const s = matchStandPruefen({ runden: 4, siege: 2, koennen: 0.5 }), weg = matchAbbruchZaehlen(matchStandPruefen(JSON.parse(JSON.stringify(matchRundeLaeuft(s)))));
  assert.deepEqual([weg.runden, weg.siege, weg.koennen, weg.offen], [5, 2, 0.5, false]);
  assert.equal(matchAbbruchZaehlen(weg), weg); // nur einmal
  assert.equal(matchRundeZaehlen(matchRundeLaeuft(s), 1).offen, false);
});

test('Ansagen: Wichtiges geht vor, Unwichtiges wartet kurz, es steht immer nur eine da', () => {
  const r = ansagenReihe(), a = (text, rang, ms = 1000) => ({ text, art: '', ms, rang: RANG[rang] });
  r.dazu(a('Sturm', 'sturm'), 0); r.dazu(a('Joel ist raus', 'ko'), 100); assert.equal(r.jetzt(200).text, 'Sturm');
  assert.equal(r.jetzt(1000).text, 'Joel ist raus'); assert.equal(r.jetzt(1900).text, 'Joel ist raus'); assert.equal(r.jetzt(2000), null);
  r.dazu(a('Hinweis', 'hinweis'), 3000); r.dazu(a('Raus!', 'gefahr'), 3100); assert.equal(r.jetzt(3100).text, 'Raus!');
  for (let t = 4000; t < 8000; t += 100) r.dazu(a('Raus!', 'gefahr', 400), t); // steht im Sturm, solange man drin ist
  r.dazu(a('alt', 'ko'), 5000); assert.equal(r.jetzt(8400), null); // zu spät: kommt nicht mehr
  r.dazu(a('x', 'ko'), 9000); r.leeren(); assert.equal(r.jetzt(9001), null);
});

test('3D-Modelle: heil, klein genug, und jede Figur hat alles, was sich bewegen soll', () => {
  for (const [name, knochen] of [...Object.keys(MATCH.figuren).map((id) => [id, [0, 1, 2, 3, 4, 5, 6]]), ['welle', [0]]]) {
    const datei = readFileSync(new URL(`../assets/match/${name}.bin`, import.meta.url)), daten = datei.buffer.slice(datei.byteOffset, datei.byteOffset + datei.length);
    const { punkte, ecken } = netzLesen(daten), n = punkte.length / 16; assert.ok(ecken.length / 3 < 16000, name); assert.ok(ecken.every((e) => e < n), name);
    assert.deepEqual([...new Set(Array.from({ length: n }, (_, i) => punkte[i * 16 + 6]))].sort(), knochen, name);
    assert.throws(() => netzLesen(daten.slice(0, -2)));
  }
});

test('die Anzeige beim Zielen rechnet wie der Schuss: Antippen, Zielhilfe und genau daneben', () => {
  for (const [feuer, ziel] of [[2, 0], [1, 5], [1, 248], [1, 40], [1, 128]]) {
    const z = duell(21); Object.assign(z.p[0], { x: 12, y: 12 }); Object.assign(z.p[1], { x: 15, y: 12.3, vx: 0, vy: 0 });
    z.w = { ...z.w, felsen: [], buesche: [] };
    const zeigt = schussZiel(z, 0, feuer, ziel); matchSchritt(z, [{ ...LEER, feuer, ziel }, LEER]);
    assert.equal(z.ereignisse.find((e) => e.art === 'schuss').ziel, zeigt.ziel); assert.equal(zeigt.wer, feuer === 2 || ziel < 10 || ziel > 240 ? 1 : -1);
    if (zeigt.wer < 0) assert.equal(zeigt.ziel, ziel);
  }
});

test('wer im Laufen schießt, zuckt nicht: blick bleibt die Laufrichtung', () => {
  const z = duell(22); z.w = { ...z.w, felsen: [], buesche: [] }; Object.assign(z.p[0], { x: 12, y: 12 }); Object.assign(z.p[1], { x: 15, y: 12 });
  matchSchritt(z, [{ ...LEER, lauf: 7, richtung: 128, feuer: 2 }, LEER]); assert.equal(z.g.length, 1); assert.equal(z.p[0].blick, 128);
  z.p[0].pause = 0; matchSchritt(z, [{ ...LEER, feuer: 2 }, LEER]); assert.ok(z.p[0].blick < 8 || z.p[0].blick > 248, 'im Stehen dreht er sich ganz');
});

test('Zielen glättet den zitternden Daumen, folgt einer echten Drehung aber sofort', () => {
  let w = null, vorher = null, summe = 0;
  for (let i = 0; i < 600; i++) { w = winkelGlaetten(w, 1 + 0.04 * (i % 2 ? 1 : -1), 1 / 60); if (vorher !== null) summe += Math.abs(w - vorher); vorher = w; }
  assert.ok(summe / 599 < 0.03, String(summe / 599)); assert.ok(Math.abs(w - 1) < 0.04);
  assert.equal(winkelGlaetten(0, 2, 1 / 60), 2); assert.equal(winkelGlaetten(0.5, 0.6, 0), 0.5);
  assert.ok(Math.abs(winkelGlaetten(3.1, -3.1, 1 / 60) - 3.1) < 0.09, 'über den Rand herum der kurze Weg');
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
  for (const id of Object.keys(MATCH.figuren)) assert.ok(existsSync(new URL(`../assets/match/${id}.webp`, import.meta.url)), id);
  for (const n of new Set(code.match(/'match[A-Z]\w+'/g))) assert.ok(SOUNDS[n.slice(1, -1)], n);
});
