import { MATCH } from '../../../js/inhalte/match.js';
import * as neu from './kern.mjs'; import * as alt from '../../../js/logik/match.js';
const G = { start: 5, klein: 0.65, je: 0.075, deckel: 40, lahm: 0.62, bremse: 0.022, jeTreffer: 2, schwer: 14, verfall: 45, zug: 0.6, streu: 1.2, anteil: 0, scheu: 2, schutz: 1, zu: 70, ...(process.argv[3] ? JSON.parse(process.argv[3]) : {}) };
const w = { ...MATCH, G, sturm: { ...MATCH.sturm, zuSek: G.zu } }, N = +process.argv[2] || 300, q = (a, p) => [...a].sort((x, y) => x - y)[Math.floor(a.length * p)];
function lauf(K, w, k0, n) {
  const S = { d: [], e: [], tr: [], wechsel: [], fuehrt30: 0, klein30: 0, n30: 0, sieg: 0, max: [], top: [] };
  for (let s = 1; s <= n; s++) {
    const z = K.matchNeu(s * 7919, [0, 1, 2, 3].map((i) => ['mose', 'paulus'][(i + s) % 2]), w); let e = 0, tr = 0, f = -1, wx = 0, l30 = null, max = 0;
    while (!z.ende && z.t < 9000) {
      K.matchSchritt(z, z.p.map((_, i) => K.matchBot(z, i, i ? 0.5 : k0)));
      for (const x of z.ereignisse) { if (x.art === 'treffer') tr++; if (x.art === 'ko' && !e) e = z.t; }
      const da = z.p.map((p, i) => [p.platz ? -1 : p.manna, i]).sort((a, b) => b[0] - a[0]); max = Math.max(max, da[0][0]);
      if (da[0][0] > da[1][0] && da[0][1] !== f) { f = da[0][1]; wx++; }
      if (z.t === 750 && !z.ende) l30 = [da[0][1], da.filter((x) => x[0] >= 0).pop()[1], da.filter((x) => x[0] >= 0).length];
    }
    const si = z.p.findIndex((p) => p.platz === 1); if (l30 && !z.ende === false && l30[2] > 2) { S.n30++; if (l30[0] === si) S.fuehrt30++; if (l30[1] === si) S.klein30++; }
    S.d.push(z.t / 30); S.e.push(e / 30); S.tr.push(tr); S.wechsel.push(wx); S.max.push(max); if (si === 0) S.sieg++;
  }
  return S;
}
for (const [name, K, ww] of (process.argv[4] ? [['heute', alt, MATCH]] : [['Riesen', neu, w]])) {
  const S = lauf(K, ww, 0.5, N);
  console.log(name, process.argv[3] || '', 'Dauer', [.1, .5, .9].map((p) => q(S.d, p).toFixed(0)).join('/'), '| erster raus', q(S.e, .5).toFixed(0), '| Treffer', q(S.tr, .5), '| Größter wechselt', q(S.wechsel, .5), 'x | bei 25 s: Größter gewinnt', (S.fuehrt30 / S.n30 * 100).toFixed(0) + '%, Kleinster', (S.klein30 / S.n30 * 100).toFixed(0) + '% | größtes Manna', q(S.max, .5), q(S.max, .9), '| Können', [.2, .9].map((k) => (lauf(K, ww, k, N / 2).sieg / (N / 2) * 100).toFixed(0) + '%').join(' '));
}
