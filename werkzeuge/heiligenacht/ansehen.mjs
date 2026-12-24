// Browser-Prüfung „Die Heilige Nacht“: spielt die Aktion durch (Uhr auf Weihnachten gestellt) und macht Bilder.
// Aufruf: node werkzeuge/heiligenacht/ansehen.mjs <zielordner> [breite=390] [höhe=844]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MINISTRIES } from '../../js/inhalte/ministries/index.js';
import { neuerLauf, neuDauerhaft, ergaenzen, startMitarbeiter } from '../../js/logik/speicher.js';

const [ziel, breite = 390, hoehe = 844] = process.argv.slice(2);
const WURZEL = fileURLToPath(new URL('../..', import.meta.url));
const { chromium } = createRequire(import.meta.url)('playwright');
const TYPEN = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff' };
const server = createServer(async (a, r) => {
  const p = normalize(decodeURIComponent(new URL(a.url, 'http://x').pathname)).replace(/^([/\\])+/, '') || 'index.html';
  if (p.startsWith('..')) return r.writeHead(403).end();
  try { const i = await readFile(join(WURZEL, p)); r.writeHead(200, { 'content-type': TYPEN[extname(p)] || 'application/octet-stream' }).end(i); } catch { r.writeHead(404).end(); }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const z = { lauf: neuerLauf(MINISTRIES, MINISTRIES.filter((m) => m.start !== false).map((m) => m.id)), dauerhaft: neuDauerhaft(MINISTRIES) };
ergaenzen(z.lauf, z.dauerhaft, MINISTRIES); startMitarbeiter(z.lauf, z.dauerhaft);
z.lauf.quests = [{ art: 'stufen', ziel: 1, stand: 1, basisSegen: 0, basisSpenden: 0 }];
z.dauerhaft.heiligenacht = { geschenke: [], sterne: 8, weise: [], begruesst: false };
const jetzt = Date.parse('2026-12-26T12:00:00+01:00');
const speicher = { idlechurch_lauf: JSON.stringify(z.lauf), idlechurch_dauerhaft: JSON.stringify(z.dauerhaft), idlechurch_zuletzt: String(jetzt),
  idlechurch_version_gesehen: '9.9.9', idlechurch_schalter: JSON.stringify({ heiligenacht: true, himmelfahrt: true, neuigkeiten: false }) };
const browser = await chromium.launch();
const fehler = [];
const s = await (await browser.newContext({ viewport: { width: +breite, height: +hoehe }, isMobile: true, hasTouch: true, serviceWorkers: 'block' })).newPage();
s.on('pageerror', (e) => fehler.push('Seite: ' + e.message));
s.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) fehler.push('Konsole: ' + m.text()); });
s.on('response', (r) => { if (r.status() === 404) fehler.push('404: ' + r.url()); });
await s.route((u) => u.hostname !== '127.0.0.1', (r) => r.abort());
await s.clock.install({ time: jetzt });
await s.addInitScript((x) => { if (!localStorage.getItem('idlechurch_lauf')) for (const [k, v] of Object.entries(x)) localStorage.setItem(k, v); }, speicher);
await s.goto(`http://127.0.0.1:${server.address().port}/index.html`);
const bild = async (n) => { await s.screenshot({ path: join(ziel, `hn-${breite}-${n}.png`) }); };
const tipp = async (w) => { await s.locator(w).first().click({ timeout: 8000, force: true }); };
const FENSTER = '.blatt[data-art="heiligenacht"]';
try {
  await s.waitForSelector(FENSTER, { timeout: 25000 }); // öffnet sich von selbst
  await s.waitForTimeout(900); await bild('1-leer');
  await tipp('[data-hn-geschenk="heiligabend"]'); await s.waitForTimeout(500); await bild('2-paket');
  await tipp('[data-hn-tippen]'); await s.waitForTimeout(700);
  await tipp('[data-hn-tippen]'); await s.waitForTimeout(800); await bild('3-paket-licht');
  await tipp('[data-hn-tippen]'); await s.waitForTimeout(350); await bild('4-springt');
  await s.waitForSelector('[data-hn-weiter]'); await s.waitForTimeout(1500); await bild('5-auftritt');
  await tipp('[data-hn-weiter]'); await s.waitForTimeout(650); await bild('6-hinstellen'); await s.waitForTimeout(1400);
  for (const g of ['tag1', 'tag2']) {
    await tipp(`[data-hn-geschenk="${g}"]`);
    for (let i = 0; i < 3; i++) { await s.waitForTimeout(150); await tipp('[data-hn-tippen]'); }
    await s.waitForSelector('[data-hn-weiter]'); await s.waitForTimeout(1300); await bild('7-' + g);
    await tipp('[data-hn-weiter]'); await s.waitForTimeout(300);
  }
  for (const w of ['weiser1', 'weiser2']) { await tipp(`[data-hn-weiser="${w}"]`); await s.waitForTimeout(1300); await bild('8-' + w); await tipp('[data-hn-weiter]'); await s.waitForTimeout(300); }
  await tipp(`${FENSTER} .schliessen`); await s.waitForTimeout(700); await bild('9-start');
  // fertige Quest öffnen → 9. Stern → Hinweis „Ein Weiser ist angekommen“
  await tipp('.quest.fertig, [data-quest="0"], .quest'); await s.waitForTimeout(700); await bild('10-hinweis');
  await tipp('.toast'); await s.waitForTimeout(900);
  await tipp('[data-hn-weiser="weiser3"]'); await s.waitForTimeout(1200); await tipp('[data-hn-weiter]'); await s.waitForTimeout(1900); await bild('11-komplett');
  await s.locator(FENSTER).evaluate((e) => { e.scrollTop = 1e5; }); await s.waitForTimeout(300); await bild('12-unten');
  await tipp('[data-hn-gruss]'); await s.waitForSelector('.hn-karte:not(.leer)', { timeout: 15000 }); await s.waitForTimeout(300); await bild('13-gruss');
  const quer = await s.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  if (quer) fehler.push('Überlauf zur Seite');
  const stand = await s.evaluate(() => { const d = JSON.parse(localStorage.getItem('idlechurch_dauerhaft')); return { hn: d.heiligenacht, eb: d.eventBelohnungen, segen: d.segen }; });
  console.log(JSON.stringify(stand));
} catch (e) { fehler.push('Ablauf: ' + e.message.split('\n')[0]); await bild('fehler'); }
await browser.close(); server.close();
console.log(fehler.length ? fehler.join('\n') : 'keine Fehler');
process.exitCode = fehler.length ? 1 : 0;
