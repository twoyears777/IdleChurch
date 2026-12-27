// node finale.mjs quer|hoch|se|pad – springt an eine Stelle der Runde (AB = Sekunde, Voreinstellung 44) und macht Bilder bis zum Ende. Alle vier spielen Bots, SAAT = welche Runde, DICHT = Sekunde, ab der der Sturm ganz zumacht
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const require = createRequire('/usr/lib/node_modules/'); let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = createRequire('/')('playwright')); }
const W = new URL('../../..', import.meta.url).pathname.replace(/\/$/, ''), art = process.argv[2], S = (process.env.AUS || '/tmp/match-pruefen').replace(/\/?$/, '/'); fs.mkdirSync(S, { recursive: true });
const typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { const p = path.join(W, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(p, (f, d) => { if (f) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': typ[path.extname(p)] || 'application/octet-stream' }); r.end(p.endsWith('/js/inhalte/match.js') && process.env.DICHT ? String(d).replace(/dichtAb: \d+/, 'dichtAb: ' + process.env.DICHT) : p.endsWith('/js/match.js') ? String(d).replace('(i ? matchBot(z, i, runde.koennen[i]) : eingabe(z))', 'matchBot(z, i, i ? 0.5 : 0.95)').replace('Date.now() & 0x7fffffff', process.env.SAAT || '7').replace('malen.neu(z);', `while (!z.ende && z.t < ${+(process.env.AB || 44) * 30}) matchSchritt(z, z.p.map((_, i) => matchBot(z, i, i ? 0.5 : 0.95))); malen.neu(z);`) : d); } }); }).listen(0);
const port = srv.address().port, g = { quer: [844, 390], hoch: [390, 844], se: [667, 375], pad: [1024, 768], kirche: [390, 844] }[art];
const br = await chromium.launch(); const ctx = await br.newContext({ viewport: { width: g[0], height: g[1] }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
await ctx.route(/supabase/, (r) => r.abort());
await ctx.addInitScript((a) => { try { if (!localStorage.getItem('gesetzt')) { localStorage.setItem('gesetzt', '1'); localStorage.setItem('idlechurch_schalter', JSON.stringify({ match: true })); if (a !== 'kirche') localStorage.setItem('idlechurch_modus', 'match'); } } catch { /* Speicher gesperrt */ } }, art);
const s = await ctx.newPage(); const fehler = []; s.on('pageerror', (e) => fehler.push(e.message)); s.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) fehler.push(m.text()); });
await s.goto(`http://localhost:${port}/`); await s.waitForTimeout(art === 'kirche' ? 6000 : 2500);
await s.locator('[data-los]').tap();
const n = +(process.env.BILDER || 8), alle = +(process.env.ALLE || 1500);
for (let i = 0; i < n; i++) { await s.waitForTimeout(alle); if (await s.locator('[data-nochmal]').count()) break; await s.screenshot({ path: `${S}finale-${art}-${i}.png` }); }
console.log(art, 'Fehler:', fehler.slice(0, 5)); await br.close(); srv.close();
