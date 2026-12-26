// Match-Spiel abstimmen: Bots gegen Bots, ohne Browser. Aufruf: node werkzeuge/match/abstimmen.mjs [Runden] [figurenAnzahl] [feld] ['{"ruheSek":6}']
import { MATCH } from '../../js/inhalte/match.js';
import { matchNeu, matchSchritt, matchBot, sieht } from '../../js/logik/match.js';

const [, , runden = '300', anzahl, feld, mehr] = process.argv;
const w = { ...MATCH, ...(mehr ? JSON.parse(mehr) : {}) };
if (anzahl) w.figurenAnzahl = +anzahl;
if (feld) { const f = +feld / MATCH.feld; w.feld = +feld; w.felsen = MATCH.felsen.map(([x, y, r]) => [x * f, y * f, r]); w.buesche = MATCH.buesche.map(([x, y, r]) => [x * f, y * f, r]); }
if (process.env.WUCHT) { const [m, p] = process.env.WUCHT.split(',').map(Number); w.figuren = { mose: { ...w.figuren.mose, wucht: m }, paulus: { ...w.figuren.paulus, wucht: p } }; }
if (process.env.WEITE) { const [m, p] = process.env.WEITE.split(',').map(Number); w.figuren = { mose: { ...w.figuren.mose, weite: m }, paulus: { ...w.figuren.paulus, weite: p } }; }
const q = (a, p) => { const b = [...a].sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(b.length * p))]; };
const arten = Object.keys(w.figuren);

function reihe(koennen0, koennenRest, n = +runden) {
  const S = { dauer: [], erster: [], kampf: [], siegeArt: {}, artAnzahl: {}, sieg: 0, ko0: 0, allein: 0, schritte: 0, treffer: [], spezial: 0, letzteSturm: 0, mannaSieger: [], sitz: {} };
  for (let s = 1; s <= n; s++) {
    const z = matchNeu(s * 7919, Array.from({ length: w.figurenAnzahl }, (_, i) => arten[(i + s) % arten.length]), w);
    let erster = 0, kampf = 0, treffer = 0;
    while (!z.ende && z.t < 300 * w.takt) {
      matchSchritt(z, z.p.map((_, i) => matchBot(z, i, i ? koennenRest : koennen0)));
      for (const e of z.ereignisse) { if (e.art === 'treffer') { treffer++; if (!kampf) kampf = z.t; } if (e.art === 'ko' && !erster) erster = z.t; if (e.art === 'ko' && e.von < 0) S.letzteSturm++; if (e.art === 'spezial') S.spezial++; }
      if (!z.p[0].platz) { S.schritte++; if (!z.p.some((p, j) => j && !p.platz && sieht(z, 0, j) && Math.abs(p.x - z.p[0].x) < 9.5 && Math.abs(p.y - z.p[0].y) < 5.5)) S.allein++; }
    }
    for (const p of z.p) S.artAnzahl[p.art] = (S.artAnzahl[p.art] || 0) + 1;
    const sieger = z.p.find((p) => p.platz === 1);
    S.siegeArt[sieger.art] = (S.siegeArt[sieger.art] || 0) + 1; S.mannaSieger.push(sieger.manna);
    if (z.p[0].platz === 1) S.sieg++;
    const sitz = z.p.indexOf(sieger); S.sitz[sitz] = (S.sitz[sitz] || 0) + 1;
    S.ko0 += z.p[0].ko; S.dauer.push(z.t / w.takt); S.erster.push(erster / w.takt); S.kampf.push(kampf / w.takt); S.treffer.push(treffer);
  }
  return { S, n };
}
const { S, n } = reihe(0.5, 0.5);
console.log(`${w.figurenAnzahl} Figuren, Feld ${w.feld}: Dauer ${[0.1, 0.5, 0.9].map((p) => q(S.dauer, p).toFixed(0)).join('/')} s, erster Treffer ${q(S.kampf, 0.5).toFixed(0)} s, erster raus ${[0.1, 0.5].map((p) => q(S.erster, p).toFixed(0)).join('/')} s, Treffer je Runde ${q(S.treffer, 0.5)}, Spezial je Runde ${(S.spezial / n).toFixed(1)}, vom Sturm raus ${(S.letzteSturm / n).toFixed(2)}, niemand im Bild ${(S.allein / S.schritte * 100).toFixed(0)} %, Manna des Siegers ${q(S.mannaSieger, 0.5)}`);
console.log('  Siege je Figur:', Object.entries(S.siegeArt).map(([a, s]) => `${a} ${(s / S.artAnzahl[a] * 100).toFixed(0)} %`).join(', '), `(fair wären ${(100 / w.figurenAnzahl).toFixed(0)} %)`, 'je Platznummer:', Object.values(S.sitz).join(' '));
console.log('  Können gegen 0,5er-Bots:', [0.2, 0.5, 0.9].map((k) => { const r = reihe(k, 0.5, Math.round(+runden / 2)); return `${k}: ${(r.S.sieg / r.n * 100).toFixed(0)} % Siege, ${(r.S.ko0 / r.n).toFixed(1)} K.o.`; }).join(' | '));
