// Ist jede Startecke gleich viel wert? Viele Runden mit gleich guten Bots, gezählt nach Ecke. Aufruf: node werkzeuge/match/ecken.mjs [Runden] [erste Saat] – 12000 Runden ≈ 27 s, Fehlerbalken dann ± 0,4 Punkte.
import { Worker, isMainThread, parentPort, workerData } from 'worker_threads';
import { MATCH } from '../../js/inhalte/match.js';
import { matchNeu, matchSchritt, matchBot, matchBesetzung } from '../../js/logik/match.js';
const arten = Object.keys(MATCH.figuren), mitte = MATCH.feld / 2, KERNE = 4;
if (!isMainThread) {
  const e = {}, zaehlen = (ort, was) => { (e[ort] ||= { sieg: 0, letzter: 0 })[was]++; };
  for (let i = workerData.von; i < workerData.bis; i++) {
    const z = matchNeu(Math.imul(i ^ (i >>> 7), 0x5bd1e995) & 0x7fffffff, matchBesetzung(arten[i % arten.length]));
    const ort = z.p.map((p) => (p.y < mitte ? 'oben ' : 'unten ') + (p.x < mitte ? 'links' : 'rechts'));
    while (!z.ende && z.t < 300 * MATCH.takt) matchSchritt(z, z.p.map((_, j) => matchBot(z, j, 0.5)));
    z.p.forEach((p, j) => { if (p.platz === 1) zaehlen(ort[j], 'sieg'); if (p.platz === z.p.length) zaehlen(ort[j], 'letzter'); });
  }
  parentPort.postMessage(e);
} else {
  const n = +(process.argv[2] || 8000), ab = +(process.argv[3] || 1);
  const alle = await Promise.all(Array.from({ length: KERNE }, (_, k) => new Promise((ok, f) => { new Worker(new URL(import.meta.url), { workerData: { von: ab + Math.floor(n * k / KERNE), bis: ab + Math.floor(n * (k + 1) / KERNE) } }).on('message', ok).on('error', f); })));
  const pr = (ort, was) => (alle.reduce((s, a) => s + a[ort][was], 0) / n * 100).toFixed(1).padStart(5) + ' %';
  for (const ort of Object.keys(alle[0]).sort()) console.log(ort.padEnd(13), 'gewinnt', pr(ort, 'sieg'), ' fliegt zuerst raus', pr(ort, 'letzter'));
  console.log(`Fehlerbalken ± ${(Math.sqrt(0.1875 / n) * 100).toFixed(1)}`);
}
