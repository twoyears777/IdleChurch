// node schau.mjs quer|hoch|se – startet das Match im Browser und macht Bilder
/* global b */
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const require = createRequire('/usr/lib/node_modules/'); let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = createRequire('/')('playwright')); }
const W = new URL('../../..', import.meta.url).pathname.replace(/\/$/, ''), art = process.argv[2], S = (process.env.AUS || '/tmp/match-pruefen').replace(/\/?$/, '/'); fs.mkdirSync(S, { recursive: true });
const typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { const p = path.join(W, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(p, (f, d) => { if (f) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': typ[path.extname(p)] || 'application/octet-stream' }); r.end(d); } }); }).listen(0);
const port = srv.address().port, g = { quer: [844, 390], hoch: [390, 844], se: [667, 375], pad: [1024, 768], kirche: [390, 844] }[art];
const br = await chromium.launch(); const ctx = await br.newContext({ viewport: { width: g[0], height: g[1] }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
await ctx.route(/supabase/, (r) => r.abort());
await ctx.addInitScript((a) => { try { if (!localStorage.getItem('gesetzt')) { localStorage.setItem('gesetzt', '1'); localStorage.setItem('idlechurch_schalter', JSON.stringify({ match: true })); if (a !== 'kirche') localStorage.setItem('idlechurch_modus', 'match'); } } catch { /* Speicher gesperrt */ } }, art);
const s = await ctx.newPage(); const fehler = []; s.on('pageerror', (e) => fehler.push(e.message)); s.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) fehler.push(m.text()); });
await s.goto(`http://localhost:${port}/`); await s.waitForTimeout(art === 'kirche' ? 6000 : 2500);
await s.screenshot({ path: `${S}${art}-1.png` });

const cdp = await ctx.newCDPSession(s); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await s.locator('[data-los]').tap();
await s.evaluate(() => { window.b = []; let v = 0; (function f(t) { if (v) b.push(t - v); v = t; requestAnimationFrame(f); })(performance.now()); });
await cdp.send('Performance.enable'); const met = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));
await s.waitForTimeout(12000);
const lauf = async (name) => { await s.evaluate(() => { b.length = 0; }); const a = await met(); await s.waitForTimeout(5000); const z = await met(); const r = await s.evaluate(() => b.length); console.log(name.padEnd(22), 'Bilder/s', (r / 5).toFixed(0), 'JS je Bild ms', ((z.ScriptDuration - a.ScriptDuration) * 1000 / r).toFixed(1), 'alles je Bild ms', ((z.TaskDuration - a.TaskDuration) * 1000 / r).toFixed(1)); };
await lauf('normal');
await s.evaluate(() => { const p = CanvasRenderingContext2D.prototype, d = Object.getOwnPropertyDescriptor(p, 'imageSmoothingQuality'); Object.defineProperty(p, 'imageSmoothingQuality', { set() { d.set.call(this, 'low'); }, get() { return 'low'; } }); }); await lauf('Glättung niedrig');
await s.evaluate(() => { window.st = CanvasRenderingContext2D.prototype.strokeText; CanvasRenderingContext2D.prototype.strokeText = () => {}; }); await lauf('+ ohne Textkontur');
await s.evaluate(() => { document.querySelector('.mt-hud').style.display = 'none'; }); await lauf('+ ohne Anzeige');
await s.evaluate(() => { CanvasRenderingContext2D.prototype.drawImage = () => {}; }); await lauf('+ ohne Bilder');
console.log(art, 'Fehler:', fehler.slice(0, 5)); await br.close(); srv.close();
