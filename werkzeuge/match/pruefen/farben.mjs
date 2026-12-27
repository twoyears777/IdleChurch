// node farben.mjs – zeichnet drei volle Szenen (Sand, Stadt, Sturm) mit dem echten Zeichner nach $AUS (Voreinstellung /tmp/match-pruefen): farben-<szene>.png.
// Danach python3 farben.py [Ordner]: dieselben Szenen in Grau und mit Farbfehlsichtigkeit nebeneinander, dazu die gemessenen Kontraste.
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const require = createRequire('/usr/lib/node_modules/'); let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = createRequire('/')('playwright')); }
const W = new URL('../../..', import.meta.url).pathname.replace(/\/$/, ''), S = (process.env.AUS || '/tmp/match-pruefen').replace(/\/?$/, '/'); fs.mkdirSync(S, { recursive: true });
const typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => { const u = q.url.split('?')[0]; if (u === '/film') { r.writeHead(200, { 'content-type': 'text/html' }); r.end('<link rel="stylesheet" href="/design/thema.css"><canvas></canvas>'); return; } fs.readFile(path.join(W, u), (f, d) => { r.writeHead(f ? 404 : 200, { 'content-type': typ[path.extname(u)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
const br = await chromium.launch(), s = await br.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 }), fehler = [];
s.on('pageerror', (e) => fehler.push(e.message)); s.on('console', (m) => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) fehler.push(m.text()); });
await s.goto(`http://localhost:${srv.address().port}/film`);
const erg = await s.evaluate(async () => {
  const { matchBildEinrichten } = await import('/js/ansicht/match.js'), L = await import('/js/logik/match.js'), { MATCH } = await import('/js/inhalte/match.js');
  await document.fonts.load('20px "Lilita One"').catch(() => 0);
  const bild = (n) => new Promise((ok) => { const b = new Image(); b.onload = () => ok([n, b]); b.src = `/assets/match/${n}.webp`; });
  const B = Object.fromEntries(await Promise.all((await (await fetch('/js/match.js')).text()).match(/const BILDER = \[(.*?)\]/s)[1].match(/\w+(?=')/g).map(bild)));
  const N = Object.fromEntries(await Promise.all([...Object.keys(MATCH.figuren), 'welle'].map(async (n) => [n, await (await fetch(`/assets/match/${n}.bin`)).arrayBuffer()])));
  const c = document.querySelector('canvas'), M = matchBildEinrichten(c, B, N, false); M.messen(844, 390);
  const aus = {}, mitte = MATCH.feld / 2;
  const szene = (name, { arten, orte, sek, vorher = () => {}, eingabe, schritte, ziel = null }) => {
    const z = L.matchNeu(5, arten); z.t = Math.round(sek * MATCH.takt); z.p.forEach((p, i) => { [p.x, p.y] = orte[i]; }); vorher(z); M.neu(z);
    const stand = () => ({ p: z.p.map((p) => ({ x: p.x, y: p.y })), g: new Map(z.g.map((g) => [g.id, { x: g.x, y: g.y }])) }); let zeit = 0;
    for (let n = 0; n < schritte; n++) { const alt = stand(); L.matchSchritt(z, z.p.map((_, i) => ({ ...L.LEER, ...eingabe(n, i) }))); for (const e of z.ereignisse) M.ereignis(e); for (const t of [0.5, 1]) { zeit += 1 / 60; M.zeichnen(z, alt, t, 1 / 60, zeit, ziel, 'Du'); } }
    aus[name] = c.toDataURL('image/png');
  };
  const drauf = (von, nach) => (Math.round(Math.atan2(nach[1] - von[1], nach[0] - von[0]) / Math.PI * 128) + 256) & 255;
  const sand = [[13.2, 6.2], [17.2, 5.6], [9.6, 4.2], [17.0, 2.4]];
  szene('sand', { arten: ['mose', 'paulus', 'jakob', 'isaak'], orte: sand, sek: 12, schritte: 16, vorher: (z) => { z.p[1].leben = 2; z.p[2].leben = 1; }, eingabe: (n, i) => (n === 6 ? { feuer: 1, ziel: i ? drauf(sand[i], sand[0]) : drauf(sand[0], sand[1]), weit: 14 } : i === 2 ? { lauf: 5, richtung: 20 } : {}) });
  const stadt = [[mitte - 3, mitte + 0.4], [mitte + 1.6, mitte - 1.4], [mitte + 3.4, mitte + 1.6], [mitte - 1, mitte - 3.4]];
  szene('stadt', { arten: ['isaak', 'mose', 'paulus', 'jakob'], orte: stadt, sek: 44, schritte: 18, vorher: (z) => { z.p[1].spezial = 2; z.p[2].spezial = 2; z.p[0].spezial = 2; z.p[3].leben = 2; }, eingabe: (n, i) => (n === 3 && i < 3 ? { spezial: 1, ziel: i ? drauf(stadt[i], stadt[0]) : 128 } : n === 10 ? { feuer: 1, ziel: i ? drauf(stadt[i], stadt[0]) : drauf(stadt[0], stadt[1]), weit: 13 } : {}) });
  const ende = [[mitte - 3.4, mitte + 3.4], [mitte + 3.6, mitte - 2.4], [mitte + 5.4, mitte + 3.4], [mitte - 5.6, mitte - 2.6]];
  szene('sturm', { arten: ['jakob', 'isaak', 'mose', 'paulus'], orte: ende, sek: 84, schritte: 14, vorher: (z) => { z.p[2].leben = 1; }, eingabe: (n, i) => (n === 4 && i ? { feuer: 1, ziel: drauf(ende[i], ende[0]), weit: 15 } : {}) });
  return aus;
});
for (const [n, d] of Object.entries(erg)) fs.writeFileSync(`${S}farben-${n}.png`, Buffer.from(d.split(',')[1], 'base64'));
console.log('Szenen', Object.keys(erg).join(', '), 'Fehler:', fehler); await br.close(); srv.close();
