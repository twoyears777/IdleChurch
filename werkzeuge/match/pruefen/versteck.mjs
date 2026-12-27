import { matchNeu, matchSchritt, matchBot, sturmRadius, richtungVon, raster } from '../../../js/logik/match.js';
import { MATCH as w } from '../../../js/inhalte/match.js';
const N = 400, pl = { [process.argv[2]]: [0,0,0,0] };
for (const art of Object.keys(pl)) for (let s = 1; s <= N; s++) {
  const z = matchNeu(s * 7919, [0,1,2,3].map((i) => ['mose','paulus'][(i + s) % 2]), w);
  while (!z.ende && z.t < 300 * w.takt) matchSchritt(z, z.p.map((p, i) => {
    if (i || art === 'bot') return matchBot(z, i, 0.5);
    if (p.platz || art === 'steht') return { lauf: 0, richtung: 0, feuer: 0, ziel: 0, spezial: 0 };
    const r = sturmRadius(z), mx = z.sturm.x, my = z.sturm.y; let vx = 0, vy = 0;
    const dm = Math.sqrt((p.x - mx) ** 2 + (p.y - my) ** 2);
    if (art === 'busch') { let b = null, bd = 1e9; for (const [x, y] of raster(w).buesche) { const d = (x - p.x) ** 2 + (y - p.y) ** 2, dr = Math.sqrt((x - mx) ** 2 + (y - my) ** 2); if (dr < r - 1 && d < bd) { bd = d; b = [x, y]; } } if (b && bd > .05) { vx = b[0] - p.x; vy = b[1] - p.y; } else if (!b) { vx = mx - p.x; vy = my - p.y; } }
    else { for (const [j, q] of z.p.entries()) if (j && !q.platz) { const d = Math.sqrt((q.x - p.x) ** 2 + (q.y - p.y) ** 2) + .01; vx += (p.x - q.x) / d ** 3; vy += (p.y - q.y) / d ** 3; } const zug = Math.max(0, dm - r + 3) * .2; vx += (mx - p.x) / (dm + .01) * zug; vy += (my - p.y) / (dm + .01) * zug; }
    const l = vx * vx + vy * vy > 1e-6; return { lauf: l ? 7 : 0, richtung: l ? richtungVon(vx, vy) : 0, feuer: 0, ziel: 0, spezial: 0 };
  }));
  pl[art][z.p[0].platz - 1]++;
}
for (const a in pl) console.log(a, pl[a].map((x) => (x / N * 100).toFixed(0) + ' %').join(' '), 'Platz 1–2:', ((pl[a][0] + pl[a][1]) / N * 100).toFixed(0));
