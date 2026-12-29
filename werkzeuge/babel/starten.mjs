// Startet die Event-Map „Turmbau zu Babel“ in Chromium (Uhr auf den 30.12.2026 gestellt, Schalter nur hier an). Für ansehen.mjs und spielen.mjs.
// Nachbau von werkzeuge/arche/starten.mjs.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MINISTRIES } from '../../js/inhalte/ministries/index.js';
import { neuerLauf, neuDauerhaft, ergaenzen, startMitarbeiter } from '../../js/logik/speicher.js';
import { eventFuer } from '../../js/inhalte/events/index.js';
import { eventMinistries, neuerEventStand } from '../../js/logik/eventlauf.js';


const ID = 'babel-2026';
const WURZEL = fileURLToPath(new URL('../..', import.meta.url));
const { chromium } = createRequire(import.meta.url)('playwright');
const TYPEN = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff' };
export async function starten({ breite = 390, hoehe = 844, dpr = 2, aendern = null, zeit = '2026-12-30T19:00:00+01:00', imEvent = true } = {}) {
  const server = createServer(async (a, r) => {
    const p = normalize(decodeURIComponent(new URL(a.url, 'http://x').pathname)).replace(/^([/\\])+/, '') || 'index.html';
    if (p.startsWith('..')) return r.writeHead(403).end();
    try { const i = await readFile(join(WURZEL, p)); r.writeHead(200, { 'content-type': TYPEN[extname(p)] || 'application/octet-stream' }).end(i); } catch { r.writeHead(404).end(); }
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const jetzt = Date.parse(zeit);
  const z = { lauf: neuerLauf(MINISTRIES, MINISTRIES.filter((m) => m.start !== false).map((m) => m.id)), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES); startMitarbeiter(z.lauf, z.dauerhaft);
  const event = eventFuer(ID);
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
  await s.addInitScript((x) => { if (!localStorage.getItem('idlechurch_lauf')) for (const [k, v] of Object.entries(x)) localStorage.setItem(k, v); }, speicher);
  await s.goto(`http://127.0.0.1:${server.address().port}/index.html`);
  return { s, fehler, zu: async () => { await browser.close(); server.close(); } };
}
