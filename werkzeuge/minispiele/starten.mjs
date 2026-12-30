// Startet die Map eines Events ab 1.33.0 (David, Speisung, Jona) in Chromium – Uhr auf den Start + 1 h gestellt, Schalter nur hier an.
// Nachbau von werkzeuge/babel/starten.mjs, mit der Event-id als Feld. Für spielen.mjs.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MINISTRIES } from '../../js/inhalte/ministries/index.js';
import { neuerLauf, neuDauerhaft, ergaenzen, startMitarbeiter } from '../../js/logik/speicher.js';
import { eventFuer } from '../../js/inhalte/events/index.js';
import { eventMinistries, neuerEventStand } from '../../js/logik/eventlauf.js';



const WURZEL = fileURLToPath(new URL('../..', import.meta.url));
const { chromium } = createRequire(import.meta.url)('playwright');
const TYPEN = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff' };
export async function starten({ id: ID, breite = 390, hoehe = 844, dpr = 2, aendern = null, zeit = null, imEvent = true } = {}) {
  const server = createServer(async (a, r) => {
    const p = normalize(decodeURIComponent(new URL(a.url, 'http://x').pathname)).replace(/^([/\\])+/, '') || 'index.html';
    if (p.startsWith('..')) return r.writeHead(403).end();
    try { const i = await readFile(join(WURZEL, p)); r.writeHead(200, { 'content-type': TYPEN[extname(p)] || 'application/octet-stream' }).end(i); } catch { r.writeHead(404).end(); }
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const event = eventFuer(ID), jetzt = zeit ? Date.parse(zeit) : Date.parse(event.start) + 3600e3;
  const z = { lauf: neuerLauf(MINISTRIES, MINISTRIES.filter((m) => m.start !== false).map((m) => m.id)), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES); startMitarbeiter(z.lauf, z.dauerhaft);

  const stand = neuerEventStand(event, eventMinistries(event), jetzt);
  for (const m of Object.values(stand.lauf.ministries)) { m.stufe = 30; m.automatisch = true; }
  stand.lauf.spenden = 48200; stand.event.gesammelt = 90000; stand.event.schlittenOrt = 0.3;
  aendern?.(stand);
  const speicher = { idlechurch_lauf: JSON.stringify(z.lauf), idlechurch_dauerhaft: JSON.stringify(z.dauerhaft), idlechurch_zuletzt: String(jetzt),
    idlechurch_version_gesehen: '9.9.9', ...(imEvent ? { idlechurch_modus: ID } : {}), ['idlechurch_event_' + ID]: JSON.stringify(stand),
    idlechurch_schalter: JSON.stringify({ ['event:' + ID]: true, heiligenacht: false, neuigkeiten: false }) };
  const browser = await chromium.launch();
  const fehler = [];
  const s = await (await browser.newContext({ viewport: { width: +breite, height: +hoehe }, deviceScaleFactor: dpr, isMobile: true, hasTouch: true, serviceWorkers: 'block' })).newPage();
  s.on('pageerror', (e) => fehler.push('Seite: ' + e.message));
  s.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) fehler.push('Konsole: ' + m.text()); });
  s.on('response', (r) => { if (r.status() === 404) fehler.push('404: ' + r.url()); });
  await s.route((u) => u.hostname !== '127.0.0.1', (r) => r.abort());
  await s.clock.install({ time: jetzt });
  // IOS15=1: wie iOS 15 / Chrome < 99 ohne c.roundRect (ab 1.34.0, Prüfung: Minispiele müssen auch dort zeichnen)
  if (process.env.IOS15) await s.addInitScript(() => { delete CanvasRenderingContext2D.prototype.roundRect; });
  await s.addInitScript((x) => { if (!localStorage.getItem('idlechurch_lauf')) for (const [k, v] of Object.entries(x)) localStorage.setItem(k, v); }, speicher);
  await s.goto(`http://127.0.0.1:${server.address().port}/index.html`);
  return { s, fehler, zu: async () => { await browser.close(); server.close(); } };
}
