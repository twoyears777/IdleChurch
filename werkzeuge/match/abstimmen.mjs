// Match-Spiel abstimmen: Bots gegen Bots, ohne Browser, auf vier Kernen gleichzeitig.
// Aufruf: node werkzeuge/match/abstimmen.mjs [Runden] ['{"leben":4,"figuren":{"mose":{"weite":4}}}'] – nur die Werte, die anders sein sollen
import { Worker, isMainThread, parentPort, workerData } from 'worker_threads';
import { MATCH } from '../../js/inhalte/match.js';
import { matchNeu, matchSchritt, matchBot, sieht, sturmRadius, finale, stadtOffen, raster, freieBahn } from '../../js/logik/match.js';

const mischen = (a, b) => { const e = { ...a }; for (const k in b) e[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) ? mischen(a[k] || {}, b[k]) : b[k]; return e; };
const q = (a, p) => { const b = [...a].sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(b.length * p))]; };

function reihe(w, koennen0, koennenRest, von, bis) {
  const arten = Object.keys(w.figuren), n = w.figurenAnzahl;
  const S = { dauer: [], erster: [], treffer: [], geheilt: [], siegeArt: {}, artAnzahl: {}, sitz: {}, siegLeben: {}, sieg: 0, spezial: 0, sturmRaus: 0, sturmWeg: 0, allein: 0, schritte: 0, fest: 0, imSturm: 0, lebt: 0, finSek: [], finTreffer: [], finNach: 0, finUngleich: 0, enden: 0, schnell: [], ko0: 0, eins: 0, einsSieg: 0, beimFall: {}, busch: 0, wand: 0, gedeckt: 0, kampf: 0, prallt: 0, ecke: {} };
  for (let s = von; s <= bis; s++) {
    const z = matchNeu(Math.imul(s, 2654435761), Array.from({ length: n }, (_, i) => arten[(i + s) % arten.length]), w);
    const ecken = z.p.map((p) => (p.y < w.feld / 2 ? 'oben ' : 'unten ') + (p.x < w.feld / 2 ? 'links' : 'rechts')); let offen = false, erster = 0, treffer = 0, geheilt = 0, finAb = 0, finTreffer = 0, finVorn = -1; const steht = z.p.map((p) => ({ x: p.x, y: p.y, seit: 0 })), voll = z.p.map(() => 0), knapp = new Set();
    while (!z.ende && z.t < 300 * w.takt) {
      const e = z.p.map((_, i) => matchBot(z, i, i ? koennenRest : koennen0));
      z.p.forEach((p, i) => { if (p.leben === w.leben) voll[i] = z.t; });
      matchSchritt(z, e);
      if (!offen && stadtOffen(z)) { offen = true; const da = z.p.filter((p) => !p.platz).length; S.beimFall[da] = (S.beimFall[da] || 0) + 1; }
      if (z.t % 6 === 0) z.p.forEach((p, i) => { // wird die Karte genutzt?
        if (p.platz) return; const k = raster(w), a = Math.floor(p.x), b = Math.floor(p.y); let wand = false;
        for (let y = b - 1; y <= b + 1; y++) for (let x = a - 1; x <= a + 1; x++) if (k.hart[y * k.n + x] === 1) wand = true;
        S.kampf++; if (k.busch[b * k.n + a]) S.busch++; if (wand) S.wand++;
        if (z.p.some((q, j) => j !== i && !q.platz && Math.hypot(q.x - p.x, q.y - p.y) < 8) && !z.p.some((q, j) => j !== i && !q.platz && Math.hypot(q.x - p.x, q.y - p.y) < 8 && freieBahn(z, p.x, p.y, q.x, q.y))) S.gedeckt++;
      });
      for (const x of z.ereignisse) {
        if (x.art === 'treffer') { treffer++; if (finAb) finTreffer++; if (x.leben === 1) knapp.add(x.i); }
        if (x.art === 'manna') geheilt++; if (x.art === 'weht') S.sturmWeg++; if (x.art === 'spezial') S.spezial++; if (x.art === 'prallt') S.prallt++;
        if (x.art === 'ko') { if (!erster) erster = z.t; if (x.von < 0) S.sturmRaus++; S.schnell.push((z.t - voll[x.i]) / w.takt); }
      }
      if (!finAb && finale(z)) { finAb = z.t; const da = z.p.map((p, i) => [p.platz ? -1 : p.leben, i]).sort((a, b) => b[0] - a[0]); if (da[0][0] > da[1][0]) finVorn = da[0][1]; }
      z.p.forEach((p, i) => { // hängt fest: will laufen, kommt aber eine Sekunde lang keinen halben Schritt weit
        if (p.platz) return; S.lebt++; if (p.imSturm) S.imSturm++;
        const f = steht[i], weg = (p.x - f.x) * (p.x - f.x) + (p.y - f.y) * (p.y - f.y);
        if (!e[i].lauf || weg > 0.25) { f.x = p.x; f.y = p.y; f.seit = 0; } else if (++f.seit > w.takt && sturmRadius(z) > 2) S.fest++;
      });
      if (!z.p[0].platz) { S.schritte++; if (!z.p.some((p, j) => j && !p.platz && sieht(z, 0, j) && Math.abs(p.x - z.p[0].x) < 10.1 && Math.abs(p.y - z.p[0].y) < 5.9)) S.allein++; }
    }
    const sitz = z.p.findIndex((p) => p.platz === 1), sieger = z.p[sitz]; S.ecke[ecken[sitz]] = (S.ecke[ecken[sitz]] || 0) + 1;
    for (const p of z.p) S.artAnzahl[p.art] = (S.artAnzahl[p.art] || 0) + 1;
    S.siegeArt[sieger.art] = (S.siegeArt[sieger.art] || 0) + 1; S.sitz[sitz] = (S.sitz[sitz] || 0) + 1; S.siegLeben[sieger.leben] = (S.siegLeben[sieger.leben] || 0) + 1;
    if (!sitz) S.sieg++;
    S.finSek.push((z.t - finAb) / w.takt); S.finTreffer.push(finTreffer); if (sturmRadius(z) < 4) S.enden++; if (finVorn >= 0) { S.finUngleich++; if (finVorn !== sitz) S.finNach++; }
    S.eins += knapp.size; if (knapp.has(sitz)) S.einsSieg++;
    S.ko0 += z.p[0].ko; S.dauer.push(z.t / w.takt); S.erster.push(erster / w.takt); S.treffer.push(treffer); S.geheilt.push(geheilt);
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
  console.log(`Dauer ${m(S.dauer, [0.1, 0.5, 0.9])} s (längste ${Math.max(...S.dauer).toFixed(0)}), erster raus ${m(S.erster, [0.1, 0.5, 0.9])} s, Treffer ${m(S.treffer, [0.1, 0.5, 0.9])}, Spezial je Runde ${(S.spezial / n).toFixed(1)}, niemand im Bild ${pr(S.allein, S.schritte)}`);
  console.log(`  von allen Leben auf null in ${m(S.schnell, [0.05, 0.5], 1)} s; geheilt je Runde ${m(S.geheilt, [0.1, 0.5, 0.9])}; der Sturm nimmt ${(S.sturmWeg / n).toFixed(2)} Leben und holt ${(S.sturmRaus / n).toFixed(2)} je Runde; ${pr(S.einsSieg, n)} der Siege nach nur noch einem Leben; Leben des Siegers ${Object.entries(S.siegLeben).map(([a, b]) => `${a}: ${pr(b, n)}`).join(', ')}`);
  console.log(`  Finale zu zweit ${m(S.finSek, [0.1, 0.5, 0.9])} s mit ${m(S.finTreffer, [0.5, 0.9])} Treffern; wer hinten liegt, gewinnt es noch ${pr(S.finNach, S.finUngleich)}; Ende im Kreis unter 4 Feldern ${pr(S.enden, n)}`);
  console.log(`  Karte: beim Mauerfall leben noch ${[4, 3, 2].map((a) => `${a}: ${pr(S.beimFall[a] || 0, n)}`).join(', ')}, vorher vorbei ${pr(n - Object.values(S.beimFall).reduce((a, b) => a + b, 0), n)}; am Fels ${pr(S.wand, S.kampf)}, im Busch ${pr(S.busch, S.kampf)}, ganz in Deckung ${pr(S.gedeckt, S.kampf)}; Schüsse an die Wand ${(S.prallt / n).toFixed(1)}`);
  console.log(`  Siege je Figur: ${Object.entries(S.siegeArt).map(([a, s]) => `${a} ${pr(s, S.artAnzahl[a])}`).join(', ')} (fair ${pr(1, w.figurenAnzahl)}), je Platznummer ${Object.values(S.sitz).map((x) => pr(x, n)).join(' ')}, je Ecke ${Object.entries(S.ecke).map(([a, x]) => `${a} ${pr(x, n)}`).join(', ')}`);
  console.log(`  Können gegen 0,5er-Bots: 0,2 → ${pr(K2.sieg, K2.dauer.length)} | 0,5 → ${pr(S.sieg, n)} | 0,9 → ${pr(K9.sieg, K9.dauer.length)} Siege; Bots hängen fest ${(S.fest / S.lebt * 100).toFixed(2)} %, stehen im Sturm ${pr(S.imSturm, S.lebt)}`);
}
