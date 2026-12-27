// Wie oft gewinnt, wer eine Figur schlecht, mittel oder richtig gut spielt? Die drei anderen sind Bots mit mittlerem Können. Ausgeglichen wäre in jeder Spalte dieselbe Zahl.
// Aufruf: node werkzeuge/match/siege.mjs [Runden je Feld] ['{"figuren":{"isaak":{"flug":5.5}}}'] – nur die Werte, die anders sein sollen. 400 Runden ≈ 40 s, Fehler dann etwa ± 2,5 Punkte
import { Worker, isMainThread, parentPort, workerData } from 'worker_threads';
import { MATCH } from '../../js/inhalte/match.js';
import { matchNeu, matchSchritt, matchBot, matchBesetzung } from '../../js/logik/match.js';
const mischen = (a, b) => { const e = { ...a }; for (const k in b) e[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) ? mischen(a[k] || {}, b[k]) : b[k]; return e; };
const STUFEN = [0.3, 0.6, 0.9], KERNE = 4;
if (!isMainThread) {
  const { mehr, von, bis } = workerData, w = mischen(MATCH, mehr), aus = {};
  for (const art of Object.keys(w.figuren)) for (const k of STUFEN) {
    const e = aus[`${art} ${k}`] = { siege: 0, schuss: 0, treffer: 0, ko: 0, platz: 0 };
    for (let i = von; i < bis; i++) {
      const z = matchNeu(Math.imul(i + 1, 2654435761), matchBesetzung(art, w), w);
      while (!z.ende && z.t < 300 * w.takt) { matchSchritt(z, z.p.map((_, j) => matchBot(z, j, j ? 0.5 : k))); for (const x of z.ereignisse) if (x.art === 'schuss' && x.i === 0) e.schuss++; }
      e.siege += z.p[0].platz === 1; e.treffer += z.p[0].treffer; e.ko += z.p[0].ko; e.platz += z.p[0].platz;
    }
  }
  parentPort.postMessage(aus);
} else {
  const N = +(process.argv[2] || 400), mehr = JSON.parse(process.argv[3] || '{}');
  const alle = await Promise.all(Array.from({ length: KERNE }, (_, i) => new Promise((ok, f) => { new Worker(new URL(import.meta.url), { workerData: { mehr, von: Math.floor(N * i / KERNE), bis: Math.floor(N * (i + 1) / KERNE) } }).on('message', ok).on('error', f); })));
  const summe = (f, w) => alle.reduce((s, a) => s + a[f][w], 0);
  console.log('Figur    ' + STUFEN.map((k) => `Können ${k}: Siege Trefferquote K.o.`.padEnd(38)).join(''));
  for (const art of Object.keys(MATCH.figuren)) console.log(art.padEnd(9) + STUFEN.map((k) => { const f = `${art} ${k}`; return `${(summe(f, 'siege') / N * 100).toFixed(0).padStart(16)} % ${(summe(f, 'treffer') / summe(f, 'schuss') * 100).toFixed(0).padStart(8)} % ${(summe(f, 'ko') / N).toFixed(2).padStart(6)}`; }).join(' '));
}
