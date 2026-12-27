// Wie stark sind die Figuren in der Hand von Menschen statt Bots? Menschen tippen meist nur (Zielautomatik), weichen selten aus und reagieren später.
// Aufruf: node werkzeuge/match/menschen.mjs [Runden je Zeile] ['{"figuren":{"mose":{"breit":0.6}}}'] – nur die Werte, die anders sein sollen. 1200 Runden ≈ 60 s, Fehler dann etwa ± 2,5 Punkte
// Drei Tabellen: vier Menschen gegeneinander (jede Figur einmal, ausgeglichen = 25 %), ein Mensch gegen drei Bots, zwei gegeneinander (Zeile gewinnt gegen Spalte, ausgeglichen = 50 %)
import { Worker, isMainThread, parentPort, workerData } from 'worker_threads';
import { MATCH } from '../../js/inhalte/match.js';
import { matchNeu, matchSchritt, matchBot, matchBesetzung, zielGegner, trifftBis } from '../../js/logik/match.js';
const mischen = (a, b) => { const e = { ...a }; for (const k in b) e[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) ? mischen(a[k] || {}, b[k]) : b[k]; return e; };
const KERNE = 4, ARTEN = Object.keys(MATCH.figuren);
// geschick = weicht so oft aus und denkt so schnell wie ein Bot mit diesem Können. zappelt = Anteil der Zeit, in der er im Kampf quer die Richtung wechselt (je 0,4 s neu).
// drueckt = Chance je Rechenschritt, dass er tippt, sobald die Zielautomatik jemanden hat. blind = tippt auch, wenn der Angriff gar nicht so weit reicht. selbst = Anteil der Schüsse, die er selbst zielt (so ungenau wie der Bot)
const MENSCHEN = { Neuling: { geschick: 0.1, zappelt: 0.35, drueckt: 0.12, blind: 0.6, selbst: 0 }, Normal: { geschick: 0.3, zappelt: 0.35, drueckt: 0.08, blind: 0.3, selbst: 0.2 }, Gut: { geschick: 0.6, zappelt: 0.25, drueckt: 0.05, blind: 0, selbst: 0.5 } };
const wuerfel = (a, b, c) => { let h = Math.imul(a + 1, 374761393) ^ Math.imul(b + 1, 668265263) ^ Math.imul(c + 1, 2147483647); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }; // eigener Zufall, damit der Kern unberührt bleibt
function mensch(z, i, m) {
  const e = { ...matchBot(z, i, m.geschick) }, p = z.p[i], wer = p.platz ? -1 : zielGegner(z, i), nah = z.w.figuren[p.art].nahkampf; if (wer < 0) return { ...e, feuer: 0 };
  if (e.lauf && !nah) { const k = Math.floor((z.t + i * 5) / 12); if (wuerfel(z.saat, k, i) < m.zappelt) e.richtung = (e.richtung + (wuerfel(z.saat, k, i + 9) < 0.5 ? 64 : 192)) & 255; }
  if (e.feuer && wuerfel(z.saat, z.t, i + 20) < m.selbst) return e; // selbst gezielt
  e.feuer = p.vorrat > 0 && !p.pause && wuerfel(z.saat, z.t, i + 30) < m.drueckt && (trifftBis(z, i, wer) || (!nah && wuerfel(z.saat, z.t, i + 40) < m.blind)) ? 2 : 0; if (e.spezial) e.spezial = 2;
  return e;
}

function spiel(saat, arten, w, wer) { // wer(i) → Mensch oder Zahl (Können eines Bots)
  const z = matchNeu(Math.imul(saat, 2654435761), arten, w), s = z.p.map(() => ({ schuss: 0, treffer: 0, doppelt: 0, spezial: 0 })), je = new Map();
  while (!z.ende && z.t < 300 * w.takt) {
    matchSchritt(z, z.p.map((_, i) => { const m = wer(i); return typeof m === 'number' ? matchBot(z, i, m) : mensch(z, i, m); }));
    for (const x of z.ereignisse) {
      if (x.art === 'schuss') s[x.i].schuss++; else if (x.art === 'spezial') s[x.i].spezial++;
      else if (x.art === 'treffer') { s[x.von].treffer++; const n = (je.get(x.g) || 0) + 1; je.set(x.g, n); if (n === 2) s[x.von].doppelt++; }
    }
  }
  return { z, s };
}
if (!isMainThread) {
  const { mehr, von, bis } = workerData, w = mischen(MATCH, mehr), aus = {}, dazu = (k, o) => { const a = aus[k] ||= {}; for (const f in o) a[f] = (a[f] || 0) + o[f]; };
  for (const [name, m] of Object.entries(MENSCHEN)) for (let n = von; n < bis; n++) {
    const arten = ARTEN.map((_, i) => ARTEN[(i + n) % ARTEN.length]), a = spiel(n + 1, arten, w, () => m);
    a.z.p.forEach((p, i) => dazu(`vier ${name} ${p.art}`, { n: 1, siege: p.platz === 1, platz: p.platz, ko: p.ko, ...a.s[i] }));
    const art = ARTEN[n % ARTEN.length], b = spiel(n + 1e6, matchBesetzung(art, w), w, (i) => (i ? 0.4 : m)); dazu(`bots ${name} ${art}`, { n: 1, siege: b.z.p[0].platz === 1 });
  }
  for (let n = von; n < bis; n++) for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) {
    const dreh = n % 2, d = spiel(n * 7 + a * 4 + b + 5e6, dreh ? [ARTEN[b], ARTEN[a]] : [ARTEN[a], ARTEN[b]], w, () => MENSCHEN.Normal); dazu(`zwei ${ARTEN[a]} ${ARTEN[b]}`, { n: 1, siege: d.z.p[dreh].platz === 1 });
  }
  parentPort.postMessage(aus);
} else {
  const N = +(process.argv[2] || 1200), mehr = JSON.parse(process.argv[3] || '{}');
  const alle = await Promise.all(Array.from({ length: KERNE }, (_, i) => new Promise((ok, f) => { new Worker(new URL(import.meta.url), { workerData: { mehr, von: Math.floor(N * i / KERNE), bis: Math.floor(N * (i + 1) / KERNE) } }).on('message', ok).on('error', f); })));
  const s = (k, f) => alle.reduce((x, a) => x + (a[k]?.[f] || 0), 0), pr = (a, b) => `${(a / b * 100).toFixed(0)} %`.padStart(6);
  for (const m of Object.keys(MENSCHEN)) {
    console.log(`\n${m}: vier davon gegeneinander | einer gegen drei Bots (Können 0,4)`);
    for (const f of ARTEN) { const k = `vier ${m} ${f}`, n = s(k, 'n'); console.log(`  ${f.padEnd(7)} Siege ${pr(s(k, 'siege'), n)}  Platz ${(s(k, 'platz') / n).toFixed(2)}  erledigt ${(s(k, 'ko') / n).toFixed(2)}  trifft ${pr(s(k, 'treffer'), s(k, 'schuss'))}  Doppeltreffer ${pr(s(k, 'doppelt'), s(k, 'schuss'))}  Spezial ${(s(k, 'spezial') / n).toFixed(2)} | Siege ${pr(s(`bots ${m} ${f}`, 'siege'), s(`bots ${m} ${f}`, 'n'))}`); }
  }
  console.log('\nZwei Normale gegeneinander, Zeile gewinnt gegen Spalte'); console.log('         ' + ARTEN.map((a) => a.padStart(8)).join(''));
  for (const a of ARTEN) console.log('  ' + a.padEnd(7) + ARTEN.map((b) => { if (a === b) return '–'.padStart(8); const vorn = ARTEN.indexOf(a) < ARTEN.indexOf(b), k = vorn ? `zwei ${a} ${b}` : `zwei ${b} ${a}`, q = s(k, 'siege') / s(k, 'n'); return `${((vorn ? q : 1 - q) * 100).toFixed(0)} %`.padStart(8); }).join(''));
}
