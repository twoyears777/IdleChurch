// node schau.mjs quer|hoch|se – startet das Match im Browser und macht Bilder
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
if (art !== 'kirche') {
  await s.locator('[data-los]').tap(); await s.evaluate(() => document.querySelector('[data-hilfelos]')?.click()); await s.waitForTimeout(1500); await s.screenshot({ path: `${S}${art}-2.png` });
  const cdp = await ctx.newCDPSession(s); const um = (x, y) => (art === 'hoch' ? { x: g[0] - y, y: x } : { x, y }); const B = Math.max(...(art === 'pad' ? [1024] : g)), H = art === 'pad' ? 768 : Math.min(...g);
  const t = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id]) => ({ ...um(x, y), id })) });
  const ende = Date.now() + 22000; let n = 0;
  await t('touchStart', [[120, H - 100, 1]]);
  while (Date.now() < ende) {
    const a = Math.floor(n / 3) * 1.1; await t('touchMove', [[120 + 40 * Math.cos(a), H - 100 + 40 * Math.sin(a), 1]]);
    if (n > 13) { await t('touchStart', [[120 + 40 * Math.cos(a), H - 100 + 40 * Math.sin(a), 1], [B - 110, H - 100, 2]]); if (n % 4 === 0) { await t('touchMove', [[120 + 40 * Math.cos(a), H - 100 + 40 * Math.sin(a), 1], [B - 145, H - 125, 2]]); if (n === 16) await s.screenshot({ path: `${S}${art}-3.png` }); } await t('touchEnd', [[B - 110, H - 100, 2]]); }
    await s.waitForTimeout(450); n++; if (n === 22 || n === 34) await s.screenshot({ path: `${S}${art}-${n === 22 ? 4 : 5}.png` });
    if (await s.locator('[data-nochmal]').count()) break;
  }
  await t('touchEnd', []);
  await s.waitForSelector('[data-nochmal]', { timeout: 70000 }).catch(() => fehler.push('kein Ende')); await s.waitForTimeout(700); await s.screenshot({ path: `${S}${art}-6.png` });
  console.log(await s.evaluate(() => localStorage.getItem('idlechurch_match')));
}
console.log(art, 'Fehler:', fehler.slice(0, 5)); await br.close(); srv.close();
