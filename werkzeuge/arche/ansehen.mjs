// Browser-Ansicht der Event-Map „Arche Noah“ (Uhr auf den 28.12.2026 gestellt, Schalter nur hier an).
// Aufruf: node werkzeuge/arche/ansehen.mjs <zielordner> [breite=390] [höhe=844] [comic]   (comic = nur Deko zeigen, die es schon im Comic-Look gibt)
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MINISTRIES } from '../../js/inhalte/ministries/index.js';
import { neuerLauf, neuDauerhaft, ergaenzen, startMitarbeiter } from '../../js/logik/speicher.js';
import { eventFuer } from '../../js/inhalte/events/index.js';
import { eventMinistries, neuerEventStand } from '../../js/logik/eventlauf.js';

const [ziel, breite = 390, hoehe = 844, comic] = process.argv.slice(2);
const ID = 'arche-2026';
const WURZEL = fileURLToPath(new URL('../..', import.meta.url));
const { chromium } = createRequire(import.meta.url)('playwright');
const TYPEN = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff' };
const server = createServer(async (a, r) => {
  const p = normalize(decodeURIComponent(new URL(a.url, 'http://x').pathname)).replace(/^([/\\])+/, '') || 'index.html';
  if (p.startsWith('..')) return r.writeHead(403).end();
  try { const i = await readFile(join(WURZEL, p)); r.writeHead(200, { 'content-type': TYPEN[extname(p)] || 'application/octet-stream' }).end(i); } catch { r.writeHead(404).end(); }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const jetzt = Date.parse('2026-12-28T19:00:00+01:00');
const z = { lauf: neuerLauf(MINISTRIES, MINISTRIES.filter((m) => m.start !== false).map((m) => m.id)), dauerhaft: neuDauerhaft(MINISTRIES) };
ergaenzen(z.lauf, z.dauerhaft, MINISTRIES); startMitarbeiter(z.lauf, z.dauerhaft);
const event = eventFuer(ID);
const stand = neuerEventStand(event, eventMinistries(event), jetzt);
for (const m of Object.values(stand.lauf.ministries)) { m.stufe = 30; m.automatisch = true; }
stand.lauf.spenden = 48200; stand.event.gesammelt = 90000; stand.event.schlittenOrt = 0.3;
const speicher = { idlechurch_lauf: JSON.stringify(z.lauf), idlechurch_dauerhaft: JSON.stringify(z.dauerhaft), idlechurch_zuletzt: String(jetzt),
  idlechurch_version_gesehen: '9.9.9', idlechurch_modus: ID, ['idlechurch_event_' + ID]: JSON.stringify(stand),
  idlechurch_schalter: JSON.stringify({ ['event:' + ID]: true, heiligenacht: false, neuigkeiten: false }) };
const browser = await chromium.launch();
const fehler = [];
const s = await (await browser.newContext({ viewport: { width: +breite, height: +hoehe }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' })).newPage();
s.on('pageerror', (e) => fehler.push('Seite: ' + e.message));
s.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) fehler.push('Konsole: ' + m.text()); });
s.on('response', (r) => { if (r.status() === 404) fehler.push('404: ' + r.url()); });
await s.route((u) => u.hostname !== '127.0.0.1', (r) => r.abort());
await s.clock.install({ time: jetzt });
await s.addInitScript((x) => { if (!localStorage.getItem('idlechurch_lauf')) for (const [k, v] of Object.entries(x)) localStorage.setItem(k, v); }, speicher);
await s.goto(`http://127.0.0.1:${server.address().port}/index.html`);
const bild = (n) => s.screenshot({ path: join(ziel, `arche-${breite}-${n}.png`) });
try {
  await s.waitForSelector('html[data-event="arche"] .gebaeude img', { timeout: 25000 });
  if (comic) await s.addStyleTag({ content: ['noah', 'taube', 'teich', 'boot', 'loewe', 'loewin', 'zebra', 'widder', 'schaf', 'vorraete', 'lagerfeuer'].map((n) => `[class*="deko"]:has(> img[src*="arche-${n}"])`).join(',') + '{display:none!important}' });
  await s.waitForTimeout(4000); await bild('1-start');
  const offen = await s.evaluate(() => [...document.querySelectorAll('.blatt, .fenster')].filter((e) => e.offsetParent).map((e) => e.className + ' ' + (e.dataset.art || '')));
  console.log('offene Fenster:', offen.join(' | ') || 'keine');
  const w = s.locator('#welt');
  for (let i = 2; i <= 5; i++) {
    const rest = await w.evaluate((e) => { const a = e.scrollTop; e.scrollTop -= e.clientHeight * 0.72; return a !== e.scrollTop; });
    if (!rest) break;
    await s.waitForTimeout(900); await bild(i + '-weiter');
  }
  if (await s.evaluate(() => document.documentElement.scrollWidth > innerWidth)) fehler.push('Überlauf zur Seite');
} catch (e) { fehler.push('Ablauf: ' + e.message.split('\n')[0]); await bild('fehler'); }
await browser.close(); server.close();
console.log(fehler.length ? [...new Set(fehler)].join('\n') : 'keine Fehler');
process.exitCode = fehler.length ? 1 : 0;
