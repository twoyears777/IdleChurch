// Browser-Prüfung „Salomos Tempel“: öffnet das Minispiel, spielt mit echten Wischgesten und macht Bilder.
// Aufruf: node werkzeuge/tempel/ansehen.mjs <zielordner> [breite=390] [höhe=844]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MINISTRIES } from '../../js/inhalte/ministries/index.js';
import { neuerLauf, neuDauerhaft, ergaenzen, startMitarbeiter } from '../../js/logik/speicher.js';
import { laufStarten, laufSchritt, schieben, drehen, absetzen } from '../../js/logik/tempel.js';
import { ziel as planen } from './spieler.mjs';

const [ziel, breite = 390, hoehe = 844] = process.argv.slice(2);
const WURZEL = fileURLToPath(new URL('../..', import.meta.url));
const { chromium } = createRequire(import.meta.url)('playwright');
const TYPEN = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = createServer(async (a, r) => {
  const p = normalize(decodeURIComponent(new URL(a.url, 'http://x').pathname)).replace(/^([/\\])+/, '') || 'index.html';
  if (p.startsWith('..')) return r.writeHead(403).end();
  try { const i = await readFile(join(WURZEL, p)); r.writeHead(200, { 'content-type': TYPEN[extname(p)] || 'application/octet-stream' }).end(i); } catch { r.writeHead(404).end(); }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const z = { lauf: neuerLauf(MINISTRIES, MINISTRIES.filter((m) => m.start !== false).map((m) => m.id)), dauerhaft: neuDauerhaft(MINISTRIES) };
ergaenzen(z.lauf, z.dauerhaft, MINISTRIES); startMitarbeiter(z.lauf, z.dauerhaft);
z.dauerhaft.prestige = 3;
const speicher = { idlechurch_lauf: JSON.stringify(z.lauf), idlechurch_dauerhaft: JSON.stringify(z.dauerhaft), idlechurch_zuletzt: String(Date.now()),
  idlechurch_version_gesehen: '9.9.9', idlechurch_schalter: JSON.stringify({ tempel: true, himmelfahrt: true, match: false, einstieg: false, neuigkeiten: false, spielidee: false }) };
const browser = await chromium.launch(), fehler = [];
const kontext = await browser.newContext({ viewport: { width: +breite, height: +hoehe }, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
const s = await kontext.newPage();
const wasDa = () => s.evaluate(() => [...document.body.children].filter((e) => e.getClientRects().length).map((e) => `${e.tagName}.${e.className}#${e.id}`).join(' | '));
s.on('pageerror', (e) => fehler.push('Seite: ' + e.message));
s.on('response', (r) => { if (r.status() === 404) fehler.push('404: ' + r.url()); });
await s.route((u) => u.hostname !== '127.0.0.1', (r) => r.abort());
await s.addInitScript((x) => { if (!localStorage.getItem('idlechurch_lauf')) for (const [k, v] of Object.entries(x)) localStorage.setItem(k, v); }, speicher);
await s.goto(`http://127.0.0.1:${server.address().port}/index.html`);
const bild = (n) => s.screenshot({ path: join(ziel, `tp-${breite}-${n}.png`) });
const cdp = await kontext.newCDPSession(s);
const finger = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
async function wischen(dx, dy) {
  const x = breite / 2, y = hoehe / 2;
  await finger('touchStart', x, y);
  for (let i = 1; i <= 4; i++) await finger('touchMove', x + dx * i / 4, y + dy * i / 4);
  await finger('touchEnd');
}
try {
  await s.waitForSelector('.tempel-knopf:not([hidden])', { timeout: 25000 });
  await s.waitForTimeout(1500);
  for (let i = 0; i < 4 && await s.locator('.blatt .schliessen').count(); i++) { await s.locator('.blatt .schliessen').first().click({ force: true }); await s.waitForTimeout(400); }
  await bild('1-welt');
  if (await s.locator('.himmelfahrt-knopf:not(.tempel-knopf):not([hidden])').count()) fehler.push('Himmelfahrt-Knopf ist noch zu sehen');
  await s.locator('.tempel-knopf').click({ force: true }); await s.waitForTimeout(700); await bild('2-start');
  await s.locator('[data-tp-start]').click(); await s.waitForTimeout(400);
  const masse = await s.evaluate(() => { const r = document.querySelector('[data-tp-feld]').getBoundingClientRect(); return { unten: Math.round(r.bottom), breite: Math.round(r.width), fenster: innerHeight }; });
  console.log(masse); if (masse.unten > masse.fenster) fehler.push('Spielfeld ragt unten raus');
  const weg = [-120, 110, 0, -60, 60, -130, 130, 0, -90];
  for (let i = 0; i < 9; i++) {
    if (i % 3 === 1) await wischen(0, 0); // tippen = drehen
    if (weg[i]) await wischen(weg[i], 0);
    if (i === 5) { await s.waitForTimeout(900); await bild('3-lauf'); }
    await wischen(0, 90); await s.waitForTimeout(380);
  }
  const p = await s.locator('[data-tp-punkte]').textContent();
  console.log('Punkte nach 9 Steinen:', p); if (!(+p >= 15 && +p <= 300)) fehler.push('Gesten: unerwartete Punkte ' + p);
  await bild('4-lauf');
  for (let i = 0; i < 40 && !(await s.locator('.hf-ende').count()); i++) { await wischen(0, 90); await s.waitForTimeout(120); }
  await s.waitForSelector('.hf-ende', { timeout: 8000 }); await s.waitForTimeout(500); await bild('5-ende');
  const best = await s.evaluate(() => JSON.parse(localStorage.getItem('idlechurch_dauerhaft')).tempel);
  console.log('gespeichert:', best); if (!best?.best) fehler.push('Bestwert nicht gespeichert');
  // mitten im Lauf schließen: danach muss das Spiel wieder normal reagieren
  await s.locator('[data-tp-start]').click(); await s.waitForTimeout(300); await wischen(0, 90); await s.waitForTimeout(300);
  await s.locator('.blatt .schliessen').first().click({ force: true }); await s.waitForTimeout(900);
  const n = await s.evaluate(() => JSON.parse(localStorage.getItem('idlechurch_dauerhaft')).tempel.laeufe);
  if (n !== 2) fehler.push('Abgebrochener Lauf nicht gezählt: ' + n);
  await s.locator('.tempel-knopf').click({ force: true, timeout: 4000 }); await s.waitForSelector('[data-tp-start]', { timeout: 4000 });
  // Bot: gleiche Saat im Browser und hier, Züge hier ausrechnen und dort mit Tasten spielen
  await s.evaluate(() => { const r = Math.random; Math.random = () => { Math.random = r; return 0.25; }; document.querySelector('[data-tp-start]').click(); });
  const l = laufStarten(Math.floor(0.25 * 2 ** 32));
  for (let i = 0; i < 75 && !l.vorbei; i++) {
    const plan = planen(l), t = [];
    for (let d = 0; d < plan.d; d++) { drehen(l); t.push('ArrowUp'); }
    while (l.stein.x !== plan.x) { const r = Math.sign(plan.x - l.stein.x); if (!schieben(l, r)) break; t.push(r < 0 ? 'ArrowLeft' : 'ArrowRight'); }
    const e = absetzen(l); t.push(' ');
    for (const k of t) await s.keyboard.press(k);
    if (e.teil === 'mauer3') { await s.waitForTimeout(250); await bild('6-bot-teil'); }
    if (e.reihen) { while (l.raeumt) laufSchritt(l, 0.05); await s.waitForTimeout(380); }
  }
  const soll = l.punkte, ist = +(await s.locator('[data-tp-punkte]').textContent()).replace('.', '');
  console.log('Bot: Reihen', l.reihen, 'Punkte hier', soll, 'im Browser', ist); if (ist !== soll) fehler.push('Bot: Browser und Logik laufen auseinander');
  await bild('7-bot');
} catch (e) { fehler.push(e.message.split('\n')[0]); await bild('fehler'); console.log(await wasDa()); }
console.log(fehler.length ? 'FEHLER\n' + fehler.join('\n') : 'ok'); await browser.close(); server.close();
process.exitCode = fehler.length ? 1 : 0;
