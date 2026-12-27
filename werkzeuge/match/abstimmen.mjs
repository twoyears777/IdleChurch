// Match-Spiel abstimmen: Bots gegen Bots, ohne Browser, auf vier Kernen gleichzeitig.
// Aufruf: node werkzeuge/match/abstimmen.mjs [Runden] ['{"groesse":{"je":0.06},"figuren":{"mose":{"weite":4}}}'] – nur die Werte, die anders sein sollen
import { Worker, isMainThread, parentPort, workerData } from 'worker_threads';
import { MATCH } from '../../js/inhalte/match.js';
import { matchNeu, matchSchritt, matchBot, sieht, sturmRadius, finale } from '../../js/logik/match.js';

const mischen = (a, b) => { const e = { ...a }; for (const k in b) e[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) ? mischen(a[k] || {}, b[k]) : b[k]; return e; };
const q = (a, p) => { const b = [...a].sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(b.length * p))]; };

function reihe(w, koennen0, koennenRest, von, bis) {
  const arten = Object.keys(w.figuren), n = w.figurenAnzahl;
  const S = { dauer: [], erster: [], treffer: [], wechsel: [], meist: [], liegt: [], siegeArt: {}, artAnzahl: {}, sitz: {}, sieg: 0, ko0: 0, spezial: 0, sturmRaus: 0, allein: 0, schritte: 0, n25: 0, gross25: 0, klein25: 0, fest: 0, imSturm: 0, lebt: 0, riese: 0, finSek: [], finTreffer: [], enden: 0, zurueck: 0, schuetze: 0, geplatzt: 0, nGross: 0, grossFin: 0, finOben: [], finUnten: [], finMeist: [] };
  for (let s = von; s <= bis; s++) {
    const z = matchNeu(Math.imul(s, 2654435761), Array.from({ length: n }, (_, i) => arten[(i + s) % arten.length]), w);
    let erster = 0, treffer = 0, wechsel = 0, fuehrt = -1, bei25 = null, liegt = 0, finAb = 0, finTreffer = 0, finGross = -1, finMeist = 0; const her = new Map(), steht = z.p.map((p) => ({ x: p.x, y: p.y, seit: 0 }));
    while (!z.ende && z.t < 300 * w.takt) {
      const e = z.p.map((_, i) => matchBot(z, i, i ? koennenRest : koennen0));
      matchSchritt(z, e);
      for (const m of z.manna) if (m.ox !== null && !her.has(m.x + '|' + m.y)) { const x = z.ereignisse.find((v) => v.art === 'treffer' && v.x === m.ox && v.y === m.oy); if (x) her.set(m.x + '|' + m.y, x); }
      for (const x of z.ereignisse) if (x.art === 'manna') { const v = her.get(x.x + '|' + x.y); if (v) { her.delete(x.x + '|' + x.y); S.geplatzt++; if (v.i === x.i) S.zurueck++; if (v.von === x.i) S.schuetze++; } }
      for (const x of z.ereignisse) { if (x.art === 'treffer') { treffer++; if (finAb) finTreffer++; } if (x.art === 'ko') { if (!erster) erster = z.t; if (x.von < 0) S.sturmRaus++; } if (x.art === 'spezial') S.spezial++; }
      const da = z.p.map((p, i) => [p.platz ? -1 : p.manna, i]).sort((a, b) => b[0] - a[0]);
      if (da[0][0] > da[1][0] && da[0][1] !== fuehrt) { fuehrt = da[0][1]; wechsel++; }
      if (z.t === 25 * w.takt && da.filter((x) => x[0] >= 0).length > 2) bei25 = [da[0][1], da.filter((x) => x[0] >= 0).pop()[1]];
      if (finAb) finMeist = Math.max(finMeist, da[0][0]);
      if (!finAb && finale(z)) { finAb = z.t; S.finOben.push(da[0][0]); S.finUnten.push(Math.max(0, da[1][0])); if (da[0][0] > da[1][0]) finGross = da[0][1]; }
      liegt = Math.max(liegt, z.manna.length);
      z.p.forEach((p, i) => { // hängt fest: will laufen, kommt aber eine Sekunde lang keinen halben Schritt weit
        if (p.platz) return; S.lebt++; if (p.imSturm) S.imSturm++; if (p.manna > w.manna.faulAb) S.riese++;
        const f = steht[i], weg = (p.x - f.x) * (p.x - f.x) + (p.y - f.y) * (p.y - f.y);
        if (!e[i].lauf || weg > 0.25) { f.x = p.x; f.y = p.y; f.seit = 0; } else if (++f.seit > w.takt && sturmRadius(z) > 2) S.fest++;
      });
      if (!z.p[0].platz) { S.schritte++; if (!z.p.some((p, j) => j && !p.platz && sieht(z, 0, j) && Math.abs(p.x - z.p[0].x) < 9.5 && Math.abs(p.y - z.p[0].y) < 5.5)) S.allein++; }
    }
    const sitz = z.p.findIndex((p) => p.platz === 1), sieger = z.p[sitz];
    for (const p of z.p) S.artAnzahl[p.art] = (S.artAnzahl[p.art] || 0) + 1;
    S.siegeArt[sieger.art] = (S.siegeArt[sieger.art] || 0) + 1; S.sitz[sitz] = (S.sitz[sitz] || 0) + 1;
    if (!sitz) S.sieg++;
    S.finMeist.push(finMeist); S.finSek.push((z.t - finAb) / w.takt); S.finTreffer.push(finTreffer); if (sturmRadius(z) < 4) S.enden++; if (finGross >= 0) { S.nGross++; if (finGross === sitz) S.grossFin++; }
    if (bei25) { S.n25++; if (bei25[0] === sitz) S.gross25++; if (bei25[1] === sitz) S.klein25++; }
    S.ko0 += z.p[0].ko; S.dauer.push(z.t / w.takt); S.erster.push(erster / w.takt); S.treffer.push(treffer); S.wechsel.push(wechsel); S.meist.push(Math.max(...z.p.map((p) => p.meist))); S.liegt.push(liegt);
  }
  return S;
}
const zusammen = (a, b) => { for (const k in b) a[k] = Array.isArray(b[k]) ? a[k].concat(b[k]) : typeof b[k] === 'object' ? Object.fromEntries([...new Set([...Object.keys(a[k]), ...Object.keys(b[k])])].map((x) => [x, (a[k][x] || 0) + (b[k][x] || 0)])) : a[k] + b[k]; return a; };

if (!isMainThread) {
  const { mehr, laeufe } = workerData, w = mischen(MATCH, mehr);
  parentPort.postMessage(laeufe.map(([k, von, bis]) => reihe(w, k, 0.5, von, bis)));
} else {
  const N = +(process.argv[2] || 400), mehr = JSON.parse(process.argv[3] || '{}'), w = mischen(MATCH, mehr), KERNE = 4;
  const teil = (n, i) => [Math.floor(n * i / KERNE) + 1, Math.floor(n * (i + 1) / KERNE)], stufen = [[0.5, N], [0.2, N / 2], [0.9, N / 2]];
  const alle = await Promise.all(Array.from({ length: KERNE }, (_, i) => new Promise((ok, f) => { new Worker(new URL(import.meta.url), { workerData: { mehr, laeufe: stufen.map(([k, n]) => [k, ...teil(n, i)]) } }).on('message', ok).on('error', f); })));
  const [S, K2, K9] = stufen.map((_, k) => alle.map((a) => a[k]).reduce(zusammen)), n = S.dauer.length, pr = (a, b) => `${(a / b * 100).toFixed(0)} %`, m = (a, ps, st = 0) => ps.map((p) => q(a, p).toFixed(st)).join('/');
  console.log(`Dauer ${m(S.dauer, [0.1, 0.5, 0.9])} s (längste ${Math.max(...S.dauer).toFixed(0)}), erster raus ${m(S.erster, [0.1, 0.5])} s, Treffer ${q(S.treffer, 0.5)}, Spezial je Runde ${(S.spezial / n).toFixed(1)}, vom Sturm raus ${(S.sturmRaus / n).toFixed(2)} je Runde, niemand im Bild ${pr(S.allein, S.schritte)}`);
  console.log(`  der Größte wechselt ${q(S.wechsel, 0.5)}-mal, bei 25 s: Größter gewinnt ${pr(S.gross25, S.n25)}, Kleinster ${pr(S.klein25, S.n25)}; meistes Manna ${m(S.meist, [0.5, 0.9, 1])}, Zeit als Riese ${pr(S.riese, S.lebt)}, liegendes Manna höchstens ${m(S.liegt, [0.5, 1])}`);
  console.log(`  Finale zu zweit ${m(S.finSek, [0.1, 0.5, 0.9])} s mit ${m(S.finTreffer, [0.5, 0.9])} Treffern, Manna am Anfang ${q(S.finOben, 0.5)} gegen ${q(S.finUnten, 0.5)}, dann höchstens ${m(S.finMeist, [0.1, 0.5, 0.9])}; der Größere gewinnt es ${pr(S.grossFin, S.nGross)}; Ende im Kreis unter 4 Feldern ${pr(S.enden, n)}; geplatztes Manna nimmt der Schütze ${pr(S.schuetze, S.geplatzt)}, der Getroffene ${pr(S.zurueck, S.geplatzt)}`);
  console.log(`  Siege je Figur: ${Object.entries(S.siegeArt).map(([a, s]) => `${a} ${pr(s, S.artAnzahl[a])}`).join(', ')} (fair ${pr(1, w.figurenAnzahl)}), je Platznummer ${Object.values(S.sitz).join(' ')}`);
  console.log(`  Können gegen 0,5er-Bots: 0,2 → ${pr(K2.sieg, K2.dauer.length)} | 0,5 → ${pr(S.sieg, n)} | 0,9 → ${pr(K9.sieg, K9.dauer.length)} Siege; Bots hängen fest ${(S.fest / S.lebt * 100).toFixed(2)} %, stehen im Sturm ${pr(S.imSturm, S.lebt)}`);
}
