// node sieg.mjs quer|hoch|se – startet das Match im Browser und macht Bilder
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const require = createRequire('/usr/lib/node_modules/'); let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = createRequire('/')('playwright')); }
const W = new URL('../../..', import.meta.url).pathname.replace(/\/$/, ''), art = process.argv[2], S = (process.env.AUS || '/tmp/match-pruefen').replace(/\/?$/, '/'); fs.mkdirSync(S, { recursive: true });
const typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { const p = path.join(W, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(p, (f, d) => { if (f) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': typ[path.extname(p)] || 'application/octet-stream' }); r.end(p.endsWith('/js/match.js') ? String(d).replace('(i ? matchBot(z, i, runde.koennen[i]) : eingabe(z))', 'matchBot(z, i, i ? 0.12 : 0.95)').replace('Date.now() & 0x7fffffff', process.env.SAAT || '7') : d); } }); }).listen(0);
const port = srv.address().port, g = { quer: [844, 390], hoch: [390, 844], se: [667, 375], pad: [1024, 768], kirche: [390, 844] }[art];
const br = await chromium.launch(); const ctx = await br.newContext({ viewport: { width: g[0], height: g[1] }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
await ctx.route(/supabase/, (r) => r.abort());
await ctx.addInitScript((a) => { try { if (!localStorage.getItem('gesetzt')) { localStorage.setItem('gesetzt', '1'); localStorage.setItem('idlechurch_schalter', JSON.stringify({ match: true })); if (a !== 'kirche') localStorage.setItem('idlechurch_modus', 'match'); } } catch { /* Speicher gesperrt */ } }, art);
const s = await ctx.newPage(); const fehler = []; s.on('pageerror', (e) => fehler.push(e.message)); s.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) fehler.push(m.text()); });
await s.goto(`http://localhost:${port}/`); await s.waitForTimeout(art === 'kirche' ? 6000 : 2500);
await s.screenshot({ path: `${S}${art}-1.png` });
await s.locator('[data-waehlen="' + (process.env.FIGUR || 'mose') + '"]').tap(); await s.locator('[data-los]').tap(); await s.evaluate(() => document.querySelector('[data-hilfelos]')?.click());
for (let i = 0; i < 24; i++) { await s.waitForTimeout(2500); if (await s.locator('[data-nochmal]').count()) break; await s.screenshot({ path: `${S}sieg-${process.env.FIGUR}-${i}.png` }); }
await s.waitForTimeout(500); await s.screenshot({ path: `${S}sieg-${process.env.FIGUR}-ende.png` }); console.log(await s.locator('.mt-schluss h1').textContent());
await s.locator('[data-nochmal]').tap(); await s.waitForTimeout(1000); await s.locator('[data-mt-pause]').tap(); await s.waitForTimeout(300); await s.screenshot({ path: `${S}pause.png` }); await s.locator('[data-weiter]').tap(); await s.waitForTimeout(200);
await s.locator('[data-mt-pause]').tap(); await s.locator('[data-kirche]').tap(); await s.waitForTimeout(5000); console.log('zurück in der Kirche:', await s.evaluate(() => !!document.querySelector('#leiste')?.children.length && localStorage.getItem('idlechurch_modus') === null && !document.querySelector('.mt-buehne')));
console.log(art, 'Fehler:', fehler.slice(0, 5)); await br.close(); srv.close();
