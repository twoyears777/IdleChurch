// Match-Spiel in der Wüste (ab 1.26.0): Regeln, Gleichheit (gleiche Saat = gleiche Runde), Bilanz, Schalter.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { MATCH } from '../js/inhalte/match.js';
import { MATCH_ZEICHEN } from '../design/match.js';
import { TEXTE } from '../js/inhalte/texte.js';
import { SCHALTER } from '../js/inhalte/schalter.js';
import { SOUNDS } from '../design/klang.js';
import { zielGegner, versteckt,
  matchNeu, matchSchritt, matchAbschliessen, matchBot, matchBotKoennen, matchBesetzung, matchSumme, botKoennenNach, sieht, zielen, schussZiel, richtungVon, spezialOrte, sturmRadius, finale, raster, stoesst, freieBahn, schussWeite, posaunen, stadtOffen, wegNach, erreichbar, laufen, voraus, LEER, RX, RY,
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
// Karte ohne Felsen, Büsche und Stadt, nur die Startplätze
const LEERE_KARTE = MATCH.karte.map((r) => r.replace(/[#SB]/g, '.')), OFFEN = { ...MATCH, karte: LEERE_KARTE, manna: { ...MATCH.manna, stadt: [] } };
// Zwei Figuren gezielt hinstellen, kein Manna im Weg
function duell(abstand, arten = ['paulus', 'mose'], w = OFFEN) {
  const z = matchNeu(5, arten, w);
  z.manna = [];
  Object.assign(z.p[0], { x: 9, y: 7 }); Object.assign(z.p[1], { x: 9 + abstand, y: 7 });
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

test('Positionen liegen auf dem Raster, in der Karte und nie in einer Wand – auch an Wasserwänden', () => {
  for (const saat of [9, 10, 11, 12]) runde(saat, 0.5, (z) => {
    for (const p of z.p) {
      assert.equal(p.x * 256, Math.round(p.x * 256)); assert.equal(p.y * 256, Math.round(p.y * 256));
      assert.ok(p.x >= 0.5 && p.x <= MATCH.feld - 0.5 && p.y >= 0.5 && p.y <= MATCH.feld - 0.5);
      if (!p.platz) assert.ok(!stoesst(z, p.x, p.y, MATCH.koerper - 0.02), `${p.x}/${p.y}`);
    }
  });
});

test('alle starten gleich stark, jeder in einer anderen Ecke, das Kartenlevel zählt nicht', () => {
  const ecken = new Set();
  for (let s = 0; s < 40; s++) {
    const z = matchNeu(s, matchBesetzung('paulus')); assert.equal(z.p.length, MATCH.figurenAnzahl); assert.equal(z.p[0].art, 'paulus');
    for (const p of z.p) { assert.equal(p.leben, 3); assert.equal(Math.hypot(p.x - 16, p.y - 16), Math.hypot(11.5, 11.5)); }
    assert.equal(new Set(z.p.map((p) => p.x + '/' + p.y)).size, 4); ecken.add(z.p[0].x + '/' + z.p[0].y);
  }
  assert.equal(ecken.size, 4, 'du startest nicht immer in derselben Ecke');
  assert.doesNotMatch(lies('js/logik/match.js') + lies('js/match.js'), /karten(Level|Bonus)|aktivesLevel|speicher\.js/);
});

test('Karte „Jericho“: für alle vier Ecken exakt gleich, keine Sackgassen und Engstellen, niemand sieht sich beim Start', () => {
  const K = MATCH.karte, n = MATCH.feld, z = matchNeu(1, matchBesetzung('mose')), k = raster(MATCH);
  assert.equal(K.length, n); for (const r of K) assert.match(r, new RegExp(`^[.#SBP]{${n}}$`));
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { assert.equal(K[y][x], K[x][n - 1 - y], `gedreht ${x}/${y}`); assert.equal(K[y][x], K[x][y], `gespiegelt ${x}/${y}`); }
  const [x0, y0] = k.start[0]; assert.equal(k.start.length, 4);
  for (const [x, y] of k.start.slice(1)) assert.ok(!freieBahn(z, x0, y0, x, y));
  for (const mitte of [0, MATCH.posaunen.anzahl * MATCH.posaunen.alleSek * T]) { // Stadt zu, Stadt offen
    z.t = mitte; const fest = (x, y) => stoesst(z, x + 0.5, y + 0.5, 0.1);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const innen = x > 11 && x < 20 && y > 11 && y < 20; if (fest(x, y) || (innen && !mitte && ((x === 13 || x === 18) || (y === 13 || y === 18)))) continue; // Lücken zwischen Säule und Mauer gibt es nur, solange die Stadt zu ist
      assert.equal(erreichbar(z, { x: x0, y: y0 }, x + 0.5, y + 0.5), !innen || mitte > 0, `${x}/${y}`);
      assert.ok(!(fest(x - 1, y) && fest(x + 1, y)) && !(fest(x, y - 1) && fest(x, y + 1)), `Engstelle ${x}/${y}`);
    }
  }
  for (const [mx, my] of MATCH.manna.stadt) assert.ok(mx > 12 && mx < 20 && my > 12 && my < 20, 'das Manna liegt in der Stadt');
  const weit = (x, y) => MATCH.manna.stadt.map(([a, b]) => Math.hypot(a - x, b - y).toFixed(6)).sort().join(); assert.equal(new Set(k.start.map((q) => weit(...q))).size, 1, 'gleich weit für alle');
});

test('sieben Posaunen, dann fallen die Mauern: vorher kommt keiner hinein, kein Schuss geht durch', () => {
  const z = matchNeu(3, ['paulus', 'mose', 'paulus', 'mose']), p = z.p[0], gehoert = [];
  Object.assign(p, { x: 16, y: 9 });
  for (let i = 0; i < 7 * MATCH.posaunen.alleSek * T + 10; i++) {
    const offen = stadtOffen(z); if (!offen) { p.vorrat = 3; assert.equal(schussWeite(z, 0, 64) < 3, true); }
    matchSchritt(z, [{ ...LEER, lauf: 7, richtung: 64, feuer: 1, ziel: 64 }, LEER, LEER, LEER]); for (const e of z.ereignisse) if (e.art === 'posaune') gehoert.push(e.n);
    if (!stadtOffen(z)) { assert.ok(p.y <= 10.5); for (const g of z.g) assert.ok(g.y <= 11); assert.equal(z.manna.length, 2); }
  }
  assert.deepEqual(gehoert, [1, 2, 3, 4, 5, 6, 7]); assert.equal(posaunen(z), 7); assert.ok(p.y > 10.6, 'jetzt ist der Weg frei');
  assert.ok(MATCH.sturm.abSek > MATCH.posaunen.anzahl * MATCH.posaunen.alleSek, 'der Sturm kommt erst, wenn man hineinkann');
});

test('Felsen halten Schüsse auf, Antippen zielt nicht durch Wände, der Zielstreifen endet an der Wand', () => {
  const z = duell(4, ['paulus', 'mose'], MATCH); Object.assign(z.p[0], { x: 12.5, y: 2.5 }); Object.assign(z.p[1], { x: 12.5, y: 6.5 }); // dazwischen: Fels 12/4
  assert.equal(zielen(z, 0, 99), 99); assert.ok(Math.abs(schussWeite(z, 0, 64) - 1.5) < 0.11); assert.ok(schussWeite(z, 0, 128) <= MATCH.figuren.paulus.weite);
  matchSchritt(z, [{ ...LEER, feuer: 1, ziel: 64 }, LEER]); let prallt = 0;
  for (let i = 0; i < 30; i++) { matchSchritt(z, [LEER, LEER]); prallt += z.ereignisse.filter((e) => e.art === 'prallt').length; }
  assert.equal(prallt, 1); assert.equal(z.p[1].leben, 3);
});

test('an einer langen Mauer gleitet man glatt entlang, und Bots finden um alles herum', () => {
  const z = matchNeu(1, matchBesetzung('mose')), p = z.p[0]; Object.assign(p, { x: 12, y: 10.5 }); const s = Math.round(MATCH.figuren.mose.tempo / T * 256) / 256;
  for (let i = 0; i < 40; i++) { const x = p.x; laufen(p, { ...LEER, lauf: 7, richtung: 32 }, z); assert.equal(p.y, 10.5); assert.ok(Math.abs(p.x - x - s * Math.SQRT1_2) < 0.01, 'kein Hängenbleiben an den Fugen'); }
  for (const [x, y] of raster(MATCH).start) for (const [zx, zy] of raster(MATCH).start) {
    Object.assign(p, { x, y }); let n = 0;
    while (Math.hypot(p.x - zx, p.y - zy) > 0.6 && n++ < 30 * T) { const [ax, ay] = wegNach(z, p, zx, zy); laufen(p, { ...LEER, lauf: 7, richtung: richtungVon(ax - p.x, ay - p.y) }, z); }
    const felder = n / T * MATCH.figuren[p.art].tempo; assert.ok(felder < 47, `${x}/${y} → ${zx}/${zy}: ${felder} Felder Umweg`);
  }
});

test('es geht sofort los: Schießen ab dem ersten Schritt, Manna liegt nur in der Stadt', () => {
  const z = matchNeu(4, matchBesetzung('mose')); assert.equal(z.manna.length, MATCH.manna.stadt.length);
  matchSchritt(z, z.p.map(() => ({ ...LEER, feuer: 2 }))); assert.equal(z.g.length, 4);
});

test('Manna gibt ein Leben zurück, höchstens bis drei: Wer alle hat, lässt es liegen', () => {
  const z = duell(12); z.p[0].leben = 1; const legen = () => { z.manna = [{ id: 1, x: 9, y: 7, ab: 0, ox: null, oy: null }]; matchSchritt(z, [LEER, LEER]); };
  legen(); assert.equal(z.p[0].leben, 2); legen(); assert.equal(z.p[0].leben, 3); assert.equal(z.manna.length, 0);
  legen(); assert.equal(z.p[0].leben, 3); assert.equal(z.manna.length, 1);
});

// Dritte Figur weit weg dazu, sonst ist schon Finale
const zuDritt = (z) => { z.p.push({ ...z.p[1], x: 26, y: 26 }); return z; };
test('ein Treffer kostet genau ein Leben, danach zählt kurz keiner mehr, beim dritten ist man raus', () => {
  const z = zuDritt(duell(3)), weg = []; let geschuetzt = 0;
  for (let i = 0; i < 20 * T && !z.p[1].platz; i++) {
    z.manna = []; z.p[0].vorrat = 3; matchSchritt(z, [{ ...LEER, feuer: 2 }, LEER, LEER]);
    for (const e of z.ereignisse) { if (e.art === 'treffer') { weg.push(z.t); assert.equal(e.leben, 3 - weg.length); assert.equal(e.von, 0); } if (e.art === 'geschuetzt') geschuetzt++; }
  }
  assert.equal(weg.length, 3); assert.ok(z.p[1].platz); assert.equal(z.p[0].ko, 1); assert.equal(z.p[0].treffer, 3); assert.ok(geschuetzt > 0);
  for (let k = 1; k < 3; k++) assert.ok(weg[k] - weg[k - 1] >= MATCH.schutzSek * T);
});

test('Manna ist selten: nur die Beute und nach dem Mauerfall ab und zu eins genau in der Mitte, im Finale keins mehr', () => {
  const lang = { ...OFFEN, sturm: { ...OFFEN.sturm, abSek: 900, zuSek: 999, dichtAb: 1999 } }, z = zuDritt(duell(12, undefined, lang)); assert.ok(!finale(z)); const wann = [];
  for (let i = 0; i < 100 * T; i++) { const n = z.manna.length; matchSchritt(z, [LEER, LEER, LEER]); if (z.manna.length > n) { wann.push(z.t / T); assert.deepEqual([z.manna[0].x, z.manna[0].y], [16, 16]); } if (z.t % (25 * T) === 0) z.manna = []; }
  assert.ok(wann.length >= 2 && wann.length <= 4 && wann.every((s) => s >= 28 && s <= MATCH.manna.regenBis), wann.join()); assert.ok(z.manna.length <= 1);
  const f = duell(12, undefined, lang); assert.ok(finale(f)); for (let i = 0; i < 60 * T; i++) { matchSchritt(f, [LEER, LEER]); assert.equal(f.manna.length, 0); }
});

test('wer erledigt wird, lässt Beute fallen, auch am Rand des Sturms immer drinnen', () => {
  const z = zuDritt(duell(3)); z.t = MATCH.sturm.zuSek * T; z.p[2].x = z.sturm.x; z.p[2].y = z.sturm.y; z.p[0].x = z.sturm.x - 5.6; z.p[0].y = z.sturm.y; z.p[1].x = z.sturm.x - 2.6; z.p[1].y = z.sturm.y;
  z.p[0].leben = 1;
  while (!z.p[0].platz) { matchSchritt(z, [LEER, { ...LEER, feuer: 1, ziel: 128 }, LEER]); assert.ok(z.t < (MATCH.sturm.zuSek + 5) * T); }
  assert.equal(z.p[1].ko, 1); const beute = z.manna.filter((m) => m.ox !== null);
  assert.equal(beute.length, MATCH.manna.beute); for (const m of beute) assert.ok(Math.hypot(m.x - z.sturm.x, m.y - z.sturm.y) <= MATCH.sturm.platz);
});

test('der Sturm kostet Leben und holt einen am Ende, liegendes Manna verweht', () => {
  const z = duell(12); z.t = MATCH.sturm.zuSek * T; z.manna = [{ id: 1, x: 25, y: 25, ab: 0, ox: null, oy: null }];
  z.p[0].leben = 1; const ab = z.t; let weht = 0;
  matchSchritt(z, [LEER, LEER]); assert.equal(z.manna.length, 0); assert.ok(z.ereignisse.some((e) => e.art === 'verweht'));
  while (!z.ende) { matchSchritt(z, [LEER, LEER]); weht += z.ereignisse.filter((e) => e.art === 'weht').length; }
  assert.equal(z.p[1].platz, 1); assert.equal(z.p[1].ko, 0); assert.ok(weht >= 1); assert.ok(z.t - ab >= MATCH.sturm.jeSek * T);
});

test('der Sturm beachtet den Schutz nach einem Treffer, danach holt er ihn sich; ohne Treffer bleibt sein Takt', () => {
  const T = MATCH.takt, sturm = (vorher) => { const z = duell(12); z.t = MATCH.sturm.zuSek * T; z.p[0].x = 2.5; z.p[0].y = 2.5; vorher(z); const wann = []; for (let k = 0; k < 9 * T && !z.p[0].platz; k++) { matchSchritt(z, [LEER, LEER]); if (z.ereignisse.some((e) => e.art === 'weht' && e.i === 0)) wann.push(z.t); } return { z, wann }; };
  const start = MATCH.sturm.zuSek * T, takt = MATCH.sturm.jeSek * T;
  assert.deepEqual(sturm(() => {}).wann, [start + takt, start + 2 * takt, start + 3 * takt]);
  const schutz = Math.round(MATCH.schutzSek * T), { wann } = sturm((z) => { z.p[0].sturm = takt - 2; z.p[0].schutz = z.t + schutz; }); // eben getroffen, und die Zeit im Sturm ist so gut wie um
  assert.equal(wann[0], start + schutz); assert.equal(wann[1] - wann[0], takt);
});

test('beenden, wenn nur noch Bots leben: jeder bekommt einen eigenen Platz, wer schon raus ist, behält seinen', () => {
  const z = matchNeu(5, matchBesetzung('mose')); Object.assign(z.p[0], { leben: 0, platz: 4 }); Object.assign(z.p[1], { leben: 1, ko: 2 }); Object.assign(z.p[2], { leben: 3 }); Object.assign(z.p[3], { leben: 1, ko: 1, treffer: 9 });
  matchAbschliessen(z); assert.deepEqual(z.p.map((p) => p.platz), [4, 2, 1, 3]); assert.equal(z.ende, true);
});

test('liegt Manna zwischen zweien, bekommt es der Nähere – egal in welcher Reihenfolge', () => {
  for (const naeher of [0, 1]) {
    const z = duell(0.9);
    z.p[0].leben = z.p[1].leben = 1; z.manna = [{ id: 1, x: z.p[naeher].x + (naeher ? -0.3 : 0.3), y: 7, ab: 0 }];
    matchSchritt(z, [LEER, LEER]);
    assert.equal(z.p[naeher].leben, 2); assert.equal(z.p[1 - naeher].leben, 1);
  }
});

test('Antippen zielt auf den nächsten Gegner, beim genauen Zielen hilft das Spiel nur ein kleines Stück', () => {
  const z = duell(3);
  matchSchritt(z, [{ ...LEER, feuer: 2 }, LEER]); warten(z, 20);
  assert.ok(z.p[1].leben < 3);
  const knapp = duell(3); matchSchritt(knapp, [{ ...LEER, feuer: 1, ziel: 10 }, LEER]);
  assert.equal(knapp.g[0].q, 0);
  const daneben = duell(3); matchSchritt(daneben, [{ ...LEER, feuer: 1, ziel: 40 }, LEER]);
  assert.equal(daneben.g[0].q, 40);
});

test('wer hinter dir steht, nimmt dir die Zielhilfe nach vorn nicht weg und bekommt keinen Schuss ab (ab 1.29.0)', () => {
  for (const art of Object.keys(MATCH.figuren)) {
    const weit = art === 'jakob' ? 2 : 4, z = duell(weit, [art, 'mose', 'mose']); Object.assign(z.p[2], { x: 7.1, y: 7 });
    const s = schussZiel(z, 0, 1, 10, 12); assert.equal(s.wer, 1, art); assert.equal(s.ziel, 0, art + ' rastet auf den vorderen ein');
    if (MATCH.figuren[art].bogen) continue;
    for (const nah of [0.8, 1, 1.1]) { const y = duell(12, [art, 'mose', 'mose']); Object.assign(y.p[1], { x: 9 - nah, y: 7 }); y.p[2].platz = 3; matchSchritt(y, [{ ...LEER, feuer: 1, ziel: 0 }, LEER, LEER]); for (let i = 0; i < 40; i++) matchSchritt(y, [LEER, LEER, LEER]); assert.equal(y.p[1].leben, 3, `${art}: ${nah} Felder hinter ihm`); }
  }
});

test('Beute landet nie im Sturm, auch nicht, wenn am Rand ein Fels liegt (ab 1.29.0)', () => {
  const orte = []; for (let y = 1; y < MATCH.karte.length - 1; y += 0.5) for (let x = 1; x < MATCH.karte[0].length - 1; x += 0.5) orte.push([x, y]);
  let geprueft = 0; for (const sek of [60, 66, 68, 70]) for (const [x, y] of orte) {
    const z = matchNeu(5, ['paulus', 'mose', 'mose', 'mose']); z.t = sek * T; z.manna = []; matchSchritt(z, [LEER, LEER, LEER, LEER]);
    const d = Math.hypot(x - z.sturm.x, y - z.sturm.y), r = sturmRadius(z); if (d < r || d > r + 2 || stoesst(z, x, y, MATCH.koerper)) continue;
    Object.assign(z.p[1], { x, y, leben: 1, schutz: 0, naechsterSturm: 0 }); z.manna = [];
    for (let i = 0; i < 5 * T && !z.p[1].platz; i++) { Object.assign(z.p[1], { x, y }); matchSchritt(z, [LEER, LEER, LEER, LEER]); }
    if (!z.p[1].platz) continue; geprueft++;
    for (const m of z.manna) assert.ok(Math.hypot(m.x - z.sturm.x, m.y - z.sturm.y) <= sturmRadius(z) + 0.1, `Beute im Sturm: ${x}/${y} nach ${sek} s`);
  }
  assert.ok(geprueft > 100, `zu wenige Fälle: ${geprueft}`);
});

test('Bots stehen nicht ewig reglos da: weder hinter einer Wand noch im Busch (ab 1.29.0)', () => {
  const arten = Object.keys(MATCH.figuren); let lang = 0;
  for (let s = 1; s <= 60; s++) {
    const z = matchNeu(s * 41, matchBesetzung(arten[s % 4])), k = matchBotKoennen(z, 0.3), a = z.p.map((p) => ({ x: p.x, y: p.y, t: 0 })); let max = 0;
    while (!z.ende && z.t < 200 * T) { matchSchritt(z, z.p.map((_, i) => matchBot(z, i, k[i] ?? 0.4))); z.p.forEach((p, i) => { if (p.platz) return; if (Math.hypot(p.x - a[i].x, p.y - a[i].y) > 0.3) a[i] = { x: p.x, y: p.y, t: z.t }; else max = Math.max(max, (z.t - a[i].t) / T); }); }
    if (max >= 25) lang++;
  }
  assert.ok(lang <= 1, `${lang} von 60 Runden mit einem Bot, der 25 s reglos steht`);
});

test('Vorrat: drei Angriffe, dann muss nachgeladen werden', () => {
  const z = duell(12);
  let schuesse = 0;
  for (let i = 0; i < (MATCH.ladenSek + 0.5) * T; i++) { z.manna = []; matchSchritt(z, [{ ...LEER, feuer: 2 }, LEER]); schuesse += z.ereignisse.filter((e) => e.art === 'schuss').length; }
  assert.equal(schuesse, 4); // 3 aus dem Vorrat + 1 nachgeladen
});

test('Spezialfähigkeit erst nach genug Treffern; das Zelt fängt vier Schüsse ab und ist dann weg', () => {
  const z = duell(3, ['paulus', 'paulus']);
  matchSchritt(z, [{ ...LEER, spezial: 1, ziel: 0 }, LEER]);
  assert.equal(z.bauten.length, 0);
  z.p[0].spezial = MATCH.spezial.treffer;
  matchSchritt(z, [{ ...LEER, spezial: 1, ziel: 0 }, LEER]);
  assert.equal(z.bauten.length, 1); assert.equal(z.p[0].spezial, 0);
  let ab = 0;
  for (let i = 0; i < 6.5 * T && z.bauten.length; i++) { z.manna = []; z.p[1].vorrat = 3; matchSchritt(z, [LEER, { ...LEER, feuer: 1, ziel: 128 }]); ab += z.ereignisse.filter((e) => e.art === 'abgefangen').length; if (z.bauten.length) assert.equal(z.p[0].leben, 3); }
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
  assert.ok(z.g.length === 1); for (let i = 0; i < 18; i++) matchSchritt(z, [LEER, LEER]);
  assert.ok(z.p[1].leben < 3);
});

test('Spezialfähigkeit landet nie in einer Wand, dahinter oder neben der Karte und verpufft nie ganz', () => {
  for (const art of ['mose', 'paulus', 'isaak']) for (let y = 0.5; y < 32; y += 1.5) for (let x = 0.5; x < 32; x += 1.5) {
    const z = duell(12, [art, 'mose'], MATCH); if (stoesst(z, x, y, 0.45)) continue; Object.assign(z.p[0], { x, y });
    for (let q = 0; q < 256; q += 16) {
      const orte = spezialOrte(z, 0, q), mitte = orte[Math.floor(orte.length / 2)]; assert.ok(orte.length >= 1);
      for (const [ox, oy] of orte) assert.ok(!stoesst(z, ox, oy, 0.001), `${art} ${x}/${y} Richtung ${q}: ${ox}/${oy}`);
      if (art !== 'mose') assert.ok(freieBahn(z, x, y, ...mitte));
    }
  }
});

// ---------- Jakob ----------
test('Jakobs Griff kostet zwei Leben, reicht aber nur ganz nah heran', () => {
  const nah = zuDritt(duell(2, ['jakob', 'mose'])); matchSchritt(nah, [{ ...LEER, feuer: 2 }, LEER, LEER]); for (let i = 0; i < 10; i++) matchSchritt(nah, [LEER, LEER, LEER]);
  assert.equal(nah.p[1].leben, 1); assert.equal(nah.p[0].spezial, 2); assert.equal(nah.p[0].treffer, 1);
  const fern = duell(2.6, ['jakob', 'mose']); matchSchritt(fern, [{ ...LEER, feuer: 1, ziel: 0 }, LEER]); warten(fern, 10); assert.equal(fern.p[1].leben, 3);
});

test('Jakob springt und hält fest: Der Gefangene kann nicht laufen, aber schießen, ein Treffer macht ihn frei', () => {
  const S = MATCH.spezial.griff, los = (abstand, vorher = () => {}) => { const z = zuDritt(duell(abstand, ['jakob', 'mose'])); z.p[0].spezial = 2; vorher(z); const arten = []; matchSchritt(z, [{ ...LEER, spezial: 2 }, LEER, LEER]); arten.push(...z.ereignisse.map((e) => e.art)); for (let i = 0; i < 12; i++) { matchSchritt(z, [LEER, LEER, LEER]); arten.push(...z.ereignisse.map((e) => e.art)); } return { z, arten }; };
  const { z, arten } = los(4); assert.ok(arten.includes('griff')); assert.ok(z.p[1].haft > z.t); assert.equal(z.p[0].sprung, 0); assert.ok(Math.hypot(z.p[1].x - z.p[0].x, z.p[1].y - z.p[0].y) < 1.4);
  const x = z.p[1].x; matchSchritt(z, [LEER, { ...LEER, lauf: 7, richtung: 0, feuer: 1, ziel: 64 }, LEER]); assert.equal(z.p[1].x, x); assert.equal(z.p[1].lauf, 0); assert.equal(z.g.length, 1, 'schießen geht');
  matchSchritt(z, [{ ...LEER, feuer: 2 }, LEER, LEER]); for (let i = 0; i < 8; i++) matchSchritt(z, [LEER, { ...LEER, lauf: 7 }, LEER]);
  assert.equal(z.p[1].leben, 1); assert.equal(z.p[1].haft, 0); assert.ok(z.p[1].x > x + 0.3, 'nach dem Treffer frei'); assert.equal(z.p[0].spezial, 0, 'ein Treffer im Griff lädt nicht nach');
  const frei = los(4); for (let i = 0; i < S.haltSek * T; i++) matchSchritt(frei.z, [LEER, LEER, LEER]); assert.ok(frei.z.p[1].haft <= frei.z.t, 'lässt von selbst los');
  assert.ok(!los(4, (q) => { q.p[1].schutz = 99; }).arten.includes('griff'), 'wer blinkt, rutscht durch'); assert.ok(!los(6).arten.includes('griff'), 'zu weit weg');
});

test('Jakobs Sprung endet an der Wand und nie in ihr', () => {
  for (let y = 0.5; y < 32; y += 2.5) for (let x = 0.5; x < 32; x += 2.5) for (let q = 0; q < 256; q += 32) {
    const z = duell(12, ['jakob', 'mose'], MATCH); if (stoesst(z, x, y, 0.48)) continue; Object.assign(z.p[0], { x, y, spezial: 2 });
    matchSchritt(z, [{ ...LEER, spezial: 1, ziel: q }, LEER]); for (let i = 0; i < 14; i++) { matchSchritt(z, [LEER, LEER]); assert.ok(!stoesst(z, z.p[0].x, z.p[0].y, 0.48)); }
    assert.equal(z.p[0].sprung, 0); assert.ok(Math.hypot(z.p[0].x - x, z.p[0].y - y) < MATCH.spezial.griff.abstand + 0.5);
  }
});

// ---------- Isaak ----------
test('Isaaks Krug fliegt über Felsen, trifft erst bei der Landung und dann jeden im Kreis, ein Zelt fängt ihn ab', () => {
  const bau = () => { const z = duell(4, ['isaak', 'mose', 'mose'], MATCH); Object.assign(z.p[0], { x: 12.5, y: 2.5 }); Object.assign(z.p[1], { x: 12.5, y: 6 }); Object.assign(z.p[2], { x: 13.4, y: 6 }); return z; }; // dazwischen: Fels 12/4
  const flug = (z, e) => { matchSchritt(z, [e, LEER, LEER]); const arten = [...z.ereignisse]; for (let i = 0; i < 40; i++) { matchSchritt(z, [LEER, LEER, LEER]); arten.push(...z.ereignisse.map((x) => ({ ...x, t: z.t }))); } return arten; };
  const z = bau(); assert.ok(!freieBahn(z, 12.5, 2.5, 12.5, 6)); const e = flug(z, { ...LEER, feuer: 2 }), wann = 3.5 / MATCH.figuren.isaak.flug * T;
  assert.deepEqual(z.p.map((p) => p.leben), [3, 2, 2]); assert.ok(e.filter((x) => x.art === 'treffer').every((x) => Math.abs(x.t - wann) < 3), 'erst bei der Landung');
  const kurz = bau(); flug(kurz, { ...LEER, feuer: 1, ziel: 64, weit: 5 }); assert.equal(kurz.p[1].leben, 3, 'zu kurz gezielt geht daneben');
  const zelt = bau(); zelt.bauten = [{ id: 9, art: 'zelt', von: 1, x: 12.5, y: 6, r: 0.95, seit: 0, bis: 999, haelt: 4 }]; assert.ok(flug(zelt, { ...LEER, feuer: 2 }).some((x) => x.art === 'abgefangen')); assert.deepEqual(zelt.p.map((p) => p.leben), [3, 3, 3]); assert.equal(zelt.bauten[0].haelt, 3);
});

test('Isaak zielt weit und nah: Der Kreis am Boden zeigt genau, wo der Krug landet', () => {
  const F = MATCH.figuren.isaak, landet = (z, e) => { const zeigt = schussZiel(z, 0, e.feuer, e.ziel, e.weit); matchSchritt(z, [{ ...LEER, ...e }, LEER]); const g = z.g[0]; assert.ok(Math.abs(g.zx - (9 + RX[zeigt.ziel] * zeigt.weite)) < 0.01); assert.ok(Math.abs(g.zy - (7 + RY[zeigt.ziel] * zeigt.weite)) < 0.01); let ort; for (let i = 0; i < 40; i++) { matchSchritt(z, [LEER, LEER]); ort = z.ereignisse.find((x) => x.art === 'landet') || ort; } assert.deepEqual([ort.x, ort.y], [g.zx, g.zy]); return zeigt; };
  assert.equal(landet(duell(12, ['isaak', 'mose']), { feuer: 1, ziel: 40, weit: 15 }).weite, F.weite); assert.equal(landet(duell(12, ['isaak', 'mose']), { feuer: 1, ziel: 40, weit: 1 }).weite, F.mindestens);
  assert.equal(landet(duell(12, ['isaak', 'mose']), { feuer: 1, ziel: 200, weit: 9 }).weite, F.weite * 9 / 15);
  assert.equal(landet(duell(4, ['isaak', 'mose']), { feuer: 2, ziel: 0, weit: 0 }).weite, 4); const hilft = landet(duell(4, ['isaak', 'mose']), { feuer: 1, ziel: 5, weit: 10 }); assert.equal(hilft.wer, 1); assert.equal(hilft.weite, 4);
  assert.equal(landet(duell(5, ['isaak', 'mose']), { feuer: 1, ziel: 0, weit: 6 }).wer, -1, 'viel zu kurz gezogen: keine Hilfe');
});

test('am Brunnen laden die Schüsse von jedem schneller, der im Kreis steht; keiner steht im Wasser, Schüsse fliegen drüber', () => {
  const B = MATCH.spezial.brunnen, z = duell(4, ['isaak', 'paulus']); z.p[0].spezial = 2; matchSchritt(z, [{ ...LEER, spezial: 1, ziel: 0 }, LEER]);
  assert.equal(z.bauten.length, 1); const b = z.bauten[0]; assert.equal(b.x, 9 + B.abstand);
  for (const p of z.p) { p.vorrat = 0; p.laden = 0; } Object.assign(z.p[1], { x: b.x + B.kreis + 0.2, y: 7 }); warten(z, 10); assert.equal(z.p[0].laden, 10 * B.laden); assert.equal(z.p[1].laden, 10); assert.ok(z.p[0].kraft && !z.p[1].kraft);
  Object.assign(z.p[1], { x: b.x + B.kreis - 0.2 }); warten(z, 1); assert.equal(z.p[1].laden, 10 + B.laden); assert.ok(z.p[1].kraft, 'er gehört allen');
  for (let i = 0; i < 40; i++) { z.manna = []; matchSchritt(z, [{ ...LEER, lauf: 7, richtung: 0 }, LEER]); assert.ok(Math.hypot(z.p[0].x - b.x, z.p[0].y - b.y) > B.radius + MATCH.koerper - 0.02); }
  Object.assign(z.p[0], { x: b.x - 1.2, y: 7 }); Object.assign(z.p[1], { x: b.x + 1.2, y: 7, vorrat: 1, schutz: 0, pause: 0 }); z.p[0].schutz = 0; const vorher = z.p[0].leben; matchSchritt(z, [LEER, { ...LEER, feuer: 1, ziel: 128 }]); warten(z, 15); assert.equal(z.p[0].leben, vorher - 1);
  for (let i = 0; i < B.sek * T; i++) matchSchritt(z, [LEER, LEER]); assert.equal(z.bauten.length, 0); assert.ok(!z.p[0].kraft);
});

test('ein Bau auf jemandem neben einer Mauer drückt ihn nie in oder durch die Mauer', () => {
  for (const [x, y] of [[16, 10.5], [10.5, 14], [5.5, 13.5], [7.5, 7.4], [9.5, 6.5], [0.5, 0.5], [31.5, 16]]) for (let q = 0; q < 256; q += 8) for (const rad of [0.55, 0.95]) {
    const z = duell(12, undefined, MATCH), p = z.p[1]; Object.assign(p, { x, y }); const drin = [Math.floor(x) < 11 || Math.floor(x) > 20 || Math.floor(y) < 11];
    z.bauten = [{ id: 1, art: 'wasserwand', von: 0, x: x + RX[q] * 0.3, y: y + RY[q] * 0.3, r: rad, seit: z.t, bis: z.t + 90, haelt: 0 }];
    for (let i = 0; i < 20; i++) { z.manna = []; matchSchritt(z, [LEER, LEER]); assert.ok(!stoesst(z, p.x, p.y, 0.48), `${x}/${y} ${q}`); }
    assert.ok(drin[0] && !(p.x > 11.5 && p.x < 20.5 && p.y > 11.5 && p.y < 20.5), 'nicht in die Stadt geschoben');
  }
});

test('das Auge im Busch stimmt: versteckt heißt wirklich, dass dich keiner sieht', () => {
  const z = duell(6, undefined, MATCH), p = z.p[0], q = z.p[1]; Object.assign(q, { x: 20, y: 8 });
  Object.assign(p, { x: 13.9, y: 8 }); assert.equal(versteckt(z, 0), 0, 'einen Schritt vor dem Busch'); assert.ok(sieht(z, 1, 0));
  Object.assign(p, { x: 14.1, y: 8 }); assert.equal(versteckt(z, 0), 1, 'die Kante des Felds zählt'); assert.ok(!sieht(z, 1, 0)); assert.equal(zielGegner(z, 1), -1);
  Object.assign(q, { x: 14.1 + MATCH.busch.nah - 0.1 }); assert.equal(versteckt(z, 0), 2, 'zu nah'); Object.assign(q, { x: 20 });
  matchSchritt(z, [{ ...LEER, feuer: 1, ziel: 128 }, LEER]); assert.equal(versteckt(z, 0), 2, 'ein Schuss verrät dich');
  for (let i = 0; i < MATCH.busch.verraetSek * T + 2; i++) matchSchritt(z, [LEER, LEER]); assert.equal(versteckt(z, 0), 1);
  p.platz = 2; assert.equal(versteckt(z, 0), 0);
  for (const saat of [3, 4, 5]) runde(saat, 0.5, (r) => r.p.forEach((_, i) => { const v = versteckt(r, i); if (v === 1) r.p.forEach((o, j) => { if (j !== i && !o.platz) assert.ok(!sieht(r, j, i)); }); }));
});

test('im Busch sieht man dich nur aus der Nähe oder direkt nach einem Angriff', () => {
  const z = duell(6, undefined, MATCH), bx = 15.5, by = 7.5; assert.equal(MATCH.karte[7][15], 'B');
  Object.assign(z.p[1], { x: bx, y: by }); Object.assign(z.p[0], { x: bx - 4, y: by });
  assert.equal(sieht(z, 0, 1), false); assert.equal(zielen(z, 0, 99), 99);
  z.p[1].zuletzt = z.t; assert.equal(sieht(z, 0, 1), true);
  z.p[1].zuletzt = -999; z.p[0].x = bx - 1.5; assert.equal(sieht(z, 0, 1), true);
});

test('fliegen zwei gleichzeitig raus, entscheiden die K.o. und nicht die Platznummer', () => {
  for (const besser of [0, 1]) {
    const z = duell(4); z.t = MATCH.sturm.zuSek * T;
    z.p.forEach((p, i) => { p.leben = 1; p.sturm = 99; p.ko = i === besser ? 2 : 1; });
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
  assert.deepEqual(z.sturm, { x: 16, y: 16 }, 'immer die Mitte, für alle gleich'); assert.ok(S.platz >= 5 * Math.SQRT2 - 1, 'die Stadt gehört zum Kampfplatz');
});

test('das Ende ist kein Mini-Kreis: Fast jede Runde ist vorbei, bevor der Sturm ganz dichtmacht', () => {
  let spaet = 0; for (let s = 1; s <= 200; s++) if (runde(s * 4241).t > MATCH.sturm.dichtAb * T) spaet++;
  assert.ok(spaet <= 4, `${spaet} von 200`);
});

test('du wirst ohne Verzögerung gezeigt: Vorausrechnen trifft genau den nächsten Schritt und ändert nichts am Stand', () => {
  const z = matchNeu(11, matchBesetzung('mose')), e = (n) => ({ ...LEER, lauf: 7, richtung: (n * 5) & 255 });
  for (let n = 0; n < 200 && !z.p[0].platz; n++) {
    const vorher = matchSumme(z), v = voraus(z, 0, e(n)); assert.equal(matchSumme(z), vorher);
    matchSchritt(z, z.p.map((_, i) => (i ? LEER : e(n)))); assert.deepEqual([v.x, v.y], [z.p[0].x, z.p[0].y]);
  }
});

test('ein Bau auf jemandem schiebt ihn zügig hinaus, versetzt ihn aber nie ruckartig', () => {
  for (let q = 0; q < 256; q += 8) for (const rad of [0.55, 0.95]) {
    const z = duell(12), p = z.p[1]; z.bauten = [{ id: 1, art: 'wasserwand', von: 0, x: p.x + RX[q] * 0.1, y: p.y + RY[q] * 0.1, r: rad, seit: z.t, bis: z.t + 90, haelt: 0 }];
    for (let i = 0; i < 10; i++) { const x = p.x, y = p.y; z.manna = []; matchSchritt(z, [LEER, LEER]); assert.ok(Math.hypot(p.x - x, p.y - y) <= MATCH.schub + 0.02, 'kein Sprung'); }
    assert.ok(Math.hypot(p.x - z.bauten[0].x, p.y - z.bauten[0].y) >= rad + 0.4, 'nach 10 Schritten draußen');
  }
});

test('Jakobs Griff: Fällt Jakob, ist der Gefangene frei; nur sein eigener Treffer lädt nicht; selbst festgehalten behält er den Sprung', () => {
  const griff = () => { const z = zuDritt(duell(2, ['jakob', 'mose'])); z.p[1].haft = z.t + 20; z.p[1].haftVon = 0; return z; };
  const weg = griff(); weg.p[0].leben = 1; weg.p[0].sturm = 9999; Object.assign(weg.p[0], { x: 0.6, y: 0.6 }); weg.t = MATCH.sturm.zuSek * T; weg.p[1].haft = weg.t + 20;
  for (let i = 0; i < 3 && !weg.p[0].platz; i++) matchSchritt(weg, [LEER, LEER, LEER]);
  assert.ok(weg.p[0].platz); assert.ok(weg.p[1].platz || weg.p[1].haft <= weg.t, 'wieder frei');
  const fest = griff(); fest.p[0].haft = fest.t + 20; fest.p[0].haftVon = 1; fest.p[0].spezial = 2;
  matchSchritt(fest, [{ ...LEER, spezial: 2 }, LEER, LEER]); assert.equal(fest.p[0].spezial, 2, 'Sprung nicht verschwendet'); assert.equal(fest.p[0].sprung, 0);
  const fremd = duell(3, ['paulus', 'mose', 'jakob']); Object.assign(fremd.p[2], { x: 25, y: 7 }); fremd.p[1].haft = fremd.t + 40; fremd.p[1].haftVon = 2;
  matchSchritt(fremd, [{ ...LEER, feuer: 2 }, LEER, LEER]); for (let i = 0; i < 15; i++) matchSchritt(fremd, [LEER, LEER, LEER]);
  assert.equal(fremd.p[1].leben, 2); assert.equal(fremd.p[0].spezial, 1, 'wer von außen trifft, lädt normal');
});

test('trifft ein Schuss nur einen, dann den vorderen – egal wer welche Platznummer hat', () => {
  for (const vorn of [1, 2]) {
    const z = duell(1.6, ['jakob', 'mose', 'paulus']); const da = [0, 0.9, 1.3]; Object.assign(z.p[vorn], { x: 9 + da[1], y: 7 }); Object.assign(z.p[3 - vorn], { x: 9 + da[2], y: 7.2 });
    matchSchritt(z, [{ ...LEER, feuer: 1, ziel: 0 }, LEER, LEER]); for (let i = 0; i < 8; i++) matchSchritt(z, [LEER, LEER, LEER]);
    assert.ok(z.p[vorn].leben < 3, `vorn steht ${vorn}`); assert.equal(z.p[3 - vorn].leben, 3);
  }
});

test('Manna direkt unter einem Brunnen lässt sich vom Rand aus holen', () => {
  const z = duell(12), p = z.p[0]; p.leben = 2; const S = MATCH.spezial.brunnen;
  z.bauten = [{ id: 1, art: 'brunnen', von: 1, x: p.x + 2, y: p.y, r: S.radius, seit: z.t, bis: z.t + 200, haelt: 0 }]; z.manna = [{ id: 1, x: p.x + 2, y: p.y, ab: 0, seit: z.t }];
  for (let i = 0; i < 60 && p.leben < 3; i++) matchSchritt(z, [{ ...LEER, lauf: 7, richtung: 0 }, LEER]);
  assert.equal(p.leben, 3);
});

test('kaputte Eingaben machen niemanden schneller und keine Zahl kaputt', () => {
  const lauf = (e) => { const z = duell(12); for (let i = 0; i < 10; i++) { z.manna = []; matchSchritt(z, [e, LEER]); } return z; };
  assert.equal(lauf({ ...LEER, lauf: 700 }).p[0].x, lauf({ ...LEER, lauf: 7 }).p[0].x);
  for (const e of [{ ...LEER, feuer: 1, ziel: 999 }, { ...LEER, feuer: 1, ziel: -1 }, { lauf: NaN, richtung: 'x', feuer: 1, ziel: undefined, weit: -9, spezial: 0 }, {}, null]) {
    const z = lauf(e); assert.ok([...z.p, ...z.g].every((x) => Number.isFinite(x.x) && Number.isFinite(x.y)), JSON.stringify(e));
  }
});

test('Wege der Bots sind für jede Ecke gleich: Karte halb herumgedreht = derselbe Weg, nur gedreht', () => {
  const z = matchNeu(3, matchBesetzung('mose')), k = raster(MATCH), F = MATCH.feld, frei = [];
  for (let y = 0; y < F; y++) for (let x = 0; x < F; x++) if (!k.hart[y * k.n + x]) frei.push([x + 0.5, y + 0.5]);
  const rund = (v) => Math.round(v * 1e6) / 1e6;
  for (let i = 0; i < 1500; i++) { // auch zur Kartenmitte, die genau auf einer Feldkante liegt
    const [ax, ay] = frei[(i * 7919) % frei.length], [bx, by] = i % 4 ? frei[(i * 104729 + 31) % frei.length] : [F / 2, F / 2];
    const [x, y] = wegNach(z, { x: ax, y: ay }, bx, by), [u, v] = wegNach(z, { x: F - ax, y: F - ay }, F - bx, F - by);
    assert.deepEqual([rund(F - u), rund(F - v)], [rund(x), rund(y)], `${ax}/${ay} → ${bx}/${by}`);
  }
});

test('Bots wissen nicht, wo jemand im Busch sitzt: Beim Streifen steuern sie nur Gegner an, die sie sehen', () => {
  const quelle = lies('js/logik/match.js'), f = quelle.slice(quelle.indexOf('function neuesZiel')); assert.match(f.slice(0, 1500), /sieht\(z, i, j\)/);
});

test('ein Sieg zählt sofort, nicht erst mit dem Ende-Menü; wer gewinnt, wird nicht als „erledigt“ angesagt', () => {
  const t = lies('js/match.js'), zaehlen = t.indexOf('matchRundeZaehlen(stand, ich.platz)'), menue = t.indexOf('runde.gezeigt = true');
  assert.ok(zaehlen > 0 && zaehlen < menue); assert.equal(t.split('matchRundeZaehlen(').length, 2, 'genau einmal gezählt'); assert.match(t, /e\.i === 0\) \{ if \(z\.p\[0\]\.platz > 1\)/);
});

test('Richtungstabelle: gleichmäßig rund, 0 = rechts, 64 = unten', () => {
  assert.equal(RX[0], 1); assert.equal(RY[64], 1); assert.equal(RX[128], -1);
  for (let i = 0; i < 256; i++) { assert.ok(Math.abs(RX[i] * RX[i] + RY[i] * RY[i] - 1) < 1e-4); assert.equal(richtungVon(RX[i], RY[i]), i); }
});

test('alle vier Figuren sind ungefähr gleich stark, und kein Platz ist im Vorteil', () => {
  const siege = {}, sitz = [0, 0, 0, 0]; const n = 500;
  const arten = Object.keys(MATCH.figuren);
  for (let s = 1; s <= n; s++) { const z = matchNeu(s * 7919, matchBesetzung(arten[s % 4])), k = matchBotKoennen(z, 0.5); while (!z.ende) matchSchritt(z, z.p.map((_, i) => matchBot(z, i, i ? k[i] : 0.5))); const i = z.p.findIndex((p) => p.platz === 1); siege[z.p[i].art] = (siege[z.p[i].art] || 0) + 1; sitz[i]++; }
  for (const a of Object.keys(MATCH.figuren)) assert.ok(siege[a] / n > 0.18 && siege[a] / n < 0.33, `${a}: ${siege[a]} von ${n}`);
  for (const x of sitz) assert.ok(x / n > 0.18 && x / n < 0.33, `Platz: ${sitz}`);
});

test('Können zählt: gute Bots gewinnen oft, schwache selten – und Bots bleiben nirgends hängen', () => {
  const siege = (k, n = 160) => { let s = 0; for (let i = 1; i <= n; i++) { const z = matchNeu(i * 104729, matchBesetzung(i % 2 ? 'mose' : 'paulus')); while (!z.ende) matchSchritt(z, z.p.map((_, j) => matchBot(z, j, j ? 0.5 : k))); if (z.p[0].platz === 1) s++; } return s / n; };
  const schwach = siege(0.15), stark = siege(0.95);
  assert.ok(schwach < 0.2 && stark > 0.4, `${schwach} / ${stark}`);
  let fest = 0, alle = 0;
  for (let s = 1; s <= 60; s++) {
    let ort = null;
    runde(s * 131, 0.5, (z) => { if (!ort) ort = z.p.map((p) => ({ x: p.x, y: p.y, t: 0 })); z.p.forEach((p, i) => { if (p.platz || sturmRadius(z) < 2 || !z.hirn[i].e.lauf) { ort[i] = { x: p.x, y: p.y, t: 0 }; return; } alle++; const o = ort[i]; if (Math.hypot(p.x - o.x, p.y - o.y) > 0.5) ort[i] = { x: p.x, y: p.y, t: 0 }; else if (++o.t > 1.5 * T) fest++; }); });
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
  const leer = { runden: 0, siege: 0, koennen: MATCH.bots.start, figur: 'mose', offen: false, online: 0, name: '' };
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
  for (const [name, knochen] of [...Object.keys(MATCH.figuren).map((id) => [id, id === 'jakob' ? [0, 1, 2, 3, 4, 5] : [0, 1, 2, 3, 4, 5, 6]]), ['welle', [0]]]) {
    const datei = readFileSync(new URL(`../assets/match/${name}.bin`, import.meta.url)), daten = datei.buffer.slice(datei.byteOffset, datei.byteOffset + datei.length);
    const { punkte, ecken } = netzLesen(daten), n = punkte.length / 16; assert.ok(ecken.length / 3 < 16000, name); assert.ok(ecken.every((e) => e < n), name);
    assert.deepEqual([...new Set(Array.from({ length: n }, (_, i) => punkte[i * 16 + 6]))].sort(), knochen, name);
    assert.throws(() => netzLesen(daten.slice(0, -2)));
  }
});

test('die Anzeige beim Zielen rechnet wie der Schuss: Antippen, Zielhilfe und genau daneben', () => {
  for (const [feuer, ziel] of [[2, 0], [1, 5], [1, 248], [1, 40], [1, 128]]) {
    const z = duell(21); Object.assign(z.p[0], { x: 12, y: 12 }); Object.assign(z.p[1], { x: 15, y: 12.3, vx: 0, vy: 0 });
    const zeigt = schussZiel(z, 0, feuer, ziel); matchSchritt(z, [{ ...LEER, feuer, ziel }, LEER]);
    assert.equal(z.ereignisse.find((e) => e.art === 'schuss').ziel, zeigt.ziel); assert.equal(zeigt.wer, feuer === 2 || ziel < 10 || ziel > 240 ? 1 : -1);
    if (zeigt.wer < 0) assert.equal(zeigt.ziel, ziel);
  }
});

test('wer im Laufen schießt, zuckt nicht: blick bleibt die Laufrichtung', () => {
  const z = duell(22); Object.assign(z.p[0], { x: 12, y: 12 }); Object.assign(z.p[1], { x: 15, y: 12 });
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
  for (const n of [...Object.keys(MATCH.figuren).map((id) => id + '-gross'), 'logo', 'knopf', 'wueste']) assert.ok(existsSync(new URL(`../assets/match/${n}.webp`, import.meta.url)), n);
  for (const n of new Set(code.match(/'match[A-Z]\w+'/g))) assert.ok(SOUNDS[n.slice(1, -1)], n);
});

test('Menüs: jedes Zeichen gibt es, und das Spiel heißt überall gleich', () => {
  const lesen = (d) => readFileSync(new URL('../' + d, import.meta.url), 'utf8'), code = lesen('js/ansicht/matchmenue.js') + lesen('js/ansicht/matchfreunde.js');
  const benutzt = new Set([...code.matchAll(/zeichen\('(\w+)'\)/g)].map((m) => m[1])); assert.ok(benutzt.size >= 6);
  for (const n of benutzt) assert.ok(MATCH_ZEICHEN[n], n);
  for (const n of Object.keys(MATCH_ZEICHEN)) assert.ok(benutzt.has(n), n + ' wird nicht benutzt');
  assert.ok(lesen('server/match/bauen.mjs').includes(`<title>${TEXTE.match.titel}</title>`)); assert.ok(TEXTE.match.freunde.teilenText('ABC').includes(TEXTE.match.titel));
});
