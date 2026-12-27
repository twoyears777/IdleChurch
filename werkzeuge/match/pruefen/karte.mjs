// node karte.mjs [Sekunden, z. B. 1,13,21,28.4,45] – die ganze Karte auf einem Bild, wie das Spiel sie zu diesem Zeitpunkt zeichnet (karte-<Sekunde>.png)
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const require = createRequire('/usr/lib/node_modules/'); let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = createRequire('/')('playwright')); }
const W = new URL('../../..', import.meta.url).pathname.replace(/\/$/, ''), S = (process.env.AUS || '/tmp/match-pruefen').replace(/\/?$/, '/'), wann = (process.argv[2] || '1,13,21,28.35,45').split(',').map(Number); fs.mkdirSync(S, { recursive: true });
const typ = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => { if (q.url === '/leer') { r.writeHead(200, { 'content-type': 'text/html' }); r.end('<!DOCTYPE html><body style="margin:0"><canvas id="c" style="width:1500px;height:1240px"></canvas>'); return; } fs.readFile(path.join(W, q.url.split('?')[0]), (f, d) => { r.writeHead(f ? 404 : 200, { 'content-type': typ[path.extname(q.url)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
const br = await chromium.launch(), s = await br.newPage({ viewport: { width: 1500, height: 1240 } }); s.on('pageerror', (e) => console.log('FEHLER', e.message)); s.on('console', (m) => { if (m.type() === 'error') console.log('FEHLER', m.text()); });
await s.goto(`http://localhost:${srv.address().port}/leer`);
for (const sek of wann) {
  await s.evaluate(async (sek) => {
    const { MATCH_BILD: B } = await import('/design/match.js'), { MATCH } = await import('/js/inhalte/match.js'), L = await import('/js/logik/match.js'), { matchBildEinrichten } = await import('/js/ansicht/match.js');
    B.sicht.breite = 39; B.sicht.tiefe = 41;
    const namen = (await (await fetch('/js/match.js')).text()).match(/const BILDER = \[(.*?)\]/s)[1].match(/\w+(?=')/g), bild = (n) => new Promise((ok) => { const b = new Image(); b.onload = () => ok([n, b]); b.src = `/assets/match/${n}.webp`; }), netz = async (n) => [n, await (await fetch(`/assets/match/${n}.bin`)).arrayBuffer()];
    const c = document.createElement('canvas'); c.style.cssText = 'width:1500px;height:1240px'; document.getElementById('c').replaceWith(c); c.id = 'c';
    const m = matchBildEinrichten(c, Object.fromEntries(await Promise.all(namen.map(bild))), Object.fromEntries(await Promise.all(['mose', 'paulus', 'jakob', 'isaak', 'welle'].map(netz))), false, () => {}), z = L.matchNeu(20, L.matchBesetzung('mose'));
    m.messen(1500, 1240); m.neu(z); let alt;
    while (z.t < sek * MATCH.takt && !z.ende) {
      alt = { p: z.p.map((p) => ({ x: p.x, y: p.y })), g: new Map(z.g.map((g) => [g.id, { x: g.x, y: g.y }])) };
      L.matchSchritt(z, z.p.map((_, i) => L.matchBot(z, i, 0.5))); for (const e of z.ereignisse) m.ereignis(e);
      if (z.t > sek * MATCH.takt - 40) m.zeichnen(z, alt, 1, 1 / 30, z.t / 30, null, 'Du');
    }
    await new Promise((ok) => { requestAnimationFrame(() => { m.zeichnen(z, alt, 1, 0, z.t / 30, null, 'Du'); window.bild = c.toDataURL('image/png'); ok(); }); });
  }, sek);
  fs.writeFileSync(`${S}karte-${sek}.png`, Buffer.from((await s.evaluate(() => window.bild)).split(',')[1], 'base64'));
}
await br.close(); srv.close(); console.log('Bilder in', S);
