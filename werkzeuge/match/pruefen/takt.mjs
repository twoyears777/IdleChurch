// node takt.mjs [Runden] – was ein Bild das Handy kostet, ohne den Grafikchip: Rechenzeit fürs Zeichnen, für einen Rechenschritt samt Bots, und wie viel Speicher-Müll je Bild anfällt
// (viel Müll = der Browser räumt öfter auf, das sind die kleinen Ruckler). 4-fach gebremst wie ein älteres Handy. Spielt ganze Runden, prüft dabei, ob der Speicher mit den Runden wächst.
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const require = createRequire('/usr/lib/node_modules/'); let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = createRequire('/')('playwright')); }
const W = new URL('../../..', import.meta.url).pathname.replace(/\/$/, ''), typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => { const u = q.url.split('?')[0]; if (u === '/film') { r.writeHead(200, { 'content-type': 'text/html' }); r.end('<link rel="stylesheet" href="/design/thema.css"><canvas></canvas>'); return; } fs.readFile(path.join(W, u), (f, d) => { r.writeHead(f ? 404 : 200, { 'content-type': typ[path.extname(u)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
const br = await chromium.launch({ args: ['--enable-precise-memory-info', '--js-flags=--expose-gc'] }), s = await br.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 }), fehler = [];
s.on('pageerror', (e) => fehler.push(e.message));
await s.goto(`http://localhost:${srv.address().port}/film`); await (await s.context().newCDPSession(s)).send('Emulation.setCPUThrottlingRate', { rate: 4 });
const erg = await s.evaluate(async (runden) => {
  const { matchBildEinrichten } = await import('/js/ansicht/match.js'), L = await import('/js/logik/match.js'), { MATCH } = await import('/js/inhalte/match.js');
  const bild = (n) => new Promise((ok) => { const b = new Image(); b.onload = () => ok([n, b]); b.src = `/assets/match/${n}.webp`; });
  const B = Object.fromEntries(await Promise.all((await (await fetch('/js/match.js')).text()).match(/const BILDER = \[(.*?)\]/s)[1].match(/\w+(?=')/g).map(bild)));
  const N = Object.fromEntries(await Promise.all([...Object.keys(MATCH.figuren), 'welle'].map(async (n) => [n, await (await fetch(`/assets/match/${n}.bin`)).arrayBuffer()])));
  const M = matchBildEinrichten(document.querySelector('canvas'), B, N, false); M.messen(844, 390);
  const lang = [], malen = [], rechnen = [], halde = [], heap = () => performance.memory.usedJSHeapSize; let muell = 0, bilder = 0;
  for (let k = 0; k < runden; k++) {
    const z = L.matchNeu(100 + k, L.matchBesetzung(Object.keys(MATCH.figuren)[k % 4])); M.neu(z); let zeit = 0, n = 0;
    while (!z.ende && n++ < 4500) {
      const alt = { p: z.p.map((p) => ({ x: p.x, y: p.y })), g: new Map(z.g.map((g) => [g.id, { x: g.x, y: g.y }])) };
      const t0 = performance.now(); L.matchSchritt(z, z.p.map((_, i) => L.matchBot(z, i, 0.5))); rechnen.push(performance.now() - t0);
      for (const e of z.ereignisse) M.ereignis(e);
      if (n % 4) continue; // jedes vierte zeichnen, damit es in eine Minute passt
      const h0 = heap(), t1 = performance.now(); zeit += 1 / 60; M.zeichnen(z, alt, 1, 1 / 60, zeit, null, 'Du'); const d = performance.now() - t1; malen.push(d); lang.push([+d.toFixed(1), `Runde ${k + 1} bei ${(z.t / 30).toFixed(1)} s: ${z.ereignisse.map((e) => e.art).join(' ') || '–'}`]); const h1 = heap(); if (h1 > h0) { muell += h1 - h0; bilder++; }
      if (n % 80 === 0) await new Promise((ok) => setTimeout(ok));
    }
    globalThis.gc?.(); halde.push(+(heap() / 1048576).toFixed(1));
  }
  const w = (a) => { a.sort((x, y) => x - y); const q = (p) => a[Math.floor((a.length - 1) * p)].toFixed(2); return `Mitte ${q(0.5)}  95 % ${q(0.95)}  99 % ${q(0.99)}  längstes ${q(1)} ms`; };
  return { malen: w(malen), rechnen: w(rechnen), langsamste: lang.sort((a, b) => b[0] - a[0]).slice(0, 8), muell: `${Math.round(muell / bilder / 1024)} KB je Bild`, halde: halde.join(' → ') + ' MB nach jeder Runde' };
}, +process.argv[2] || 4);
console.log(erg, 'Fehler:', fehler); await br.close(); srv.close();
