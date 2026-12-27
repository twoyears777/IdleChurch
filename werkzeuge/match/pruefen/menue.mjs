// node menue.mjs – alle Menüs auf jeder Handygröße: Passt alles ins Bild, sind die Knöpfe groß genug (Apple: 44 Punkte, Text mindestens 11)? Bilder nach $AUS: menue-<größe>-<menü>.png
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const require = createRequire('/usr/lib/node_modules/'); let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = createRequire('/')('playwright')); }
const W = new URL('../../..', import.meta.url).pathname.replace(/\/$/, ''), S = (process.env.AUS || '/tmp/match-pruefen').replace(/\/?$/, '/'); fs.mkdirSync(S, { recursive: true });
const typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { const p = path.join(W, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(p, (f, d) => { r.writeHead(f ? 404 : 200, { 'content-type': typ[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
const GROESSEN = { klein: [568, 320], 'se-leiste': [667, 331], se: [667, 375], mini: [812, 375], iphone: [844, 390], max: [956, 440], 'hoch-klein': [320, 568], hoch: [390, 844], pad: [1024, 768] };
const br = await chromium.launch(); let schlecht = 0;
await Promise.all(Object.entries(GROESSEN).map(async ([name, [w, h]]) => {
  const ctx = await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, serviceWorkers: 'block' }); await ctx.route(/supabase/, (r) => r.abort());
  await ctx.addInitScript(() => { localStorage.setItem('idlechurch_schalter', JSON.stringify({ match: true })); localStorage.setItem('idlechurch_modus', 'match'); localStorage.setItem('idlechurch_match', JSON.stringify({ runden: 12, siege: 3, figur: 'isaak' })); });
  const s = await ctx.newPage(); await s.goto(`http://localhost:${srv.address().port}/`); await s.waitForSelector('[data-los]', { timeout: 40000 });
  const pruefen = async (menue) => {
    await s.waitForTimeout(300); await s.screenshot({ path: `${S}menue-${name}-${menue}.png` });
    const m = await s.evaluate(() => {
      const e = document.querySelector('.mt-ebene'), aus = [], quer = innerWidth > innerHeight;
      if (e.scrollHeight > e.clientHeight + 1) aus.push(`${e.scrollHeight - e.clientHeight} px zu hoch`); if (e.scrollWidth > e.clientWidth + 1) aus.push(`${e.scrollWidth - e.clientWidth} px zu breit`);
      for (const k of document.querySelectorAll('.mt-ebene button')) { const r = k.getBoundingClientRect(), hoch = quer ? r.height : r.width, breit = quer ? r.width : r.height; if (hoch < 43.5 || breit < 43.5) aus.push(`Knopf „${k.textContent.trim()}“ nur ${Math.round(breit)} × ${Math.round(hoch)}`); if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) aus.push(`Knopf „${k.textContent.trim()}“ ragt hinaus`); }
      for (const t of document.querySelectorAll('.mt-ebene *')) if ([...t.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim()) && parseFloat(getComputedStyle(t).fontSize) < 11) aus.push(`Schrift ${getComputedStyle(t).fontSize}: ${t.textContent.slice(0, 20)}`);
      return aus;
    });
    schlecht += m.length; console.log(`${name.padEnd(11)} ${w} × ${h}  ${menue.padEnd(6)} ${m.length ? 'FEHLER: ' + m.join(', ') : 'OK'}`);
  };
  await pruefen('start'); await s.tap('[data-los]'); await s.waitForTimeout(400); await s.keyboard.press('Escape'); await s.waitForSelector('[data-weiter]'); await pruefen('pause'); await ctx.close();
}));
console.log(schlecht ? `${schlecht} FEHLER` : 'alles OK'); await br.close(); srv.close();
