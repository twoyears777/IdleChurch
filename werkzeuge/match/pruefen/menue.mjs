// node menue.mjs – alle Menüs auf jeder Handygröße: Passt alles ins Bild, sind die Knöpfe groß genug (Apple: 44 Punkte, Text mindestens 11)? Bilder nach $AUS: menue-<größe>-<menü>.png
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const require = createRequire('/usr/lib/node_modules/'); let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = createRequire('/')('playwright')); }
const W = new URL('../../..', import.meta.url).pathname.replace(/\/$/, ''), S = (process.env.AUS || '/tmp/match-pruefen').replace(/\/?$/, '/'); fs.mkdirSync(S, { recursive: true });
const typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { const p = path.join(W, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(p, (f, d) => { r.writeHead(f ? 404 : 200, { 'content-type': typ[path.extname(p)] || 'application/octet-stream' }); r.end(!f && p.endsWith('index.html') ? d.toString().replace('<html', '<html data-match-server=""') : d); }); }).listen(0); // mit eingetragenem Server, damit „Mit Freunden“ da ist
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
    schlecht += m.length; console.log(`${name.padEnd(11)} ${w} × ${h}  ${menue.padEnd(10)} ${m.length ? 'FEHLER: ' + m.join(', ') : 'OK'}`);
  };
  await pruefen('start'); await s.tap('[data-hilfe]'); await pruefen('hilfe'); await s.tap('[data-hilfezu]');
  // Mit Freunden: jedes Menü mit den längsten Namen, ohne Server direkt aus der Ansicht (matchfreunde.js braucht von der Bühne nur Ebene und Anzeige)
  const freunde = (was) => s.evaluate(async (n) => {
    const m = await import('/js/ansicht/matchfreunde.js'), b = { ebene: document.querySelector('[data-match-ebene]'), hud: document.querySelector('[data-mt-hud]') }, nichts = () => {}, f = ['mose', 'paulus', 'jakob', 'isaak'], N = 'WWMWWMWWMW', sitze = f.map((figur, i) => ({ name: N, figur, da: i !== 2, ms: 188 }));
    if (n === 'freunde') m.freundeZeigen(b, { name: N, hinweis: 'Keine Verbindung. Schau mal, ob du online bist.' }, {}); if (n === 'name') m.tastaturZeigen(b, { frage: 'name', text: N }, {}); if (n === 'code') m.tastaturZeigen(b, { frage: 'code', text: 'WM8' }, {});
    for (const [k, wirt] of [['raum', 0], ['raum-gast', 1]]) if (n === k) m.raumZeigen(b, { verbunden: wirt === 0, code: 'WMWMWM', lage: { sitze, du: 0, wirt }, figuren: f, figur: wirt ? 'isaak' : 'jakob', plaetze: 4, kopiert: false }, {});
    for (const [k, startest] of [['ergebnis', true], ['ergeb-gast', false]]) if (n === k) m.freundeEndeZeigen(b, { reihen: f.map((figur, i) => ({ platz: i + 1, name: N, figur, ko: 3 - i, du: startest === (i === 0) && i < 2 })), startest, wirt: N, verbunden: startest }, {}); if (n === 'laeuft') m.freundePauseZeigen(b, { weiter: nichts, verlassen: nichts });
  }, was);
  for (const n of ['freunde', 'name', 'code', 'raum', 'raum-gast', 'ergebnis', 'ergeb-gast', 'laeuft']) { await freunde(n); await pruefen(n); }
  await s.reload(); await s.waitForSelector('[data-los]', { timeout: 40000 }); await s.tap('[data-los]'); await s.evaluate(() => document.querySelector('[data-hilfelos]')?.click()); await s.waitForTimeout(400); await s.keyboard.press('Escape'); await s.waitForSelector('[data-weiter]'); await pruefen('pause'); await ctx.close();
}));
console.log(schlecht ? `${schlecht} FEHLER` : 'alles OK'); await br.close(); srv.close();
