// WERKZEUG: Leistungs-Check (ab 1.17.0, Performance-/Stabilitäts-Update D12, Go Lukas). Aufruf: npm run leistung
// Spielt in Chromium (iPhone-Größe 390×844, dpr 3) mit einem reichen Spielstand durch: Welt im Leerlauf, die großen Menüs,
// eine legendäre Karte, 15× Menü auf/zu. Gemessen: Grafik-Ebenen (Fläche × dpr² × 4 Byte ≈ Grafikspeicher – der Grund
// für die iPhone-Abstürze in 1.16.0), CPU-Last, Knoten/Listener (Lecks), Fehler. Über einer Grenze → Exit-Code 1.
// Grenzen: Vorschlag Claude, aus den Messungen zu 1.16.1/1.17.0 mit Luft (Welt ≈ 165 MB, Menüs ≈ 190 MB, Jesus ≈ 250 MB;
// vor dem Hotfix: Charaktere ≈ 500 MB). Optionen: --drossel 4 (CPU 4× langsamer, wie ein älteres Handy), --details.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const WURZEL = fileURLToPath(new URL('..', import.meta.url));
const GRENZEN = {
  weltMb: 230, // Grafikspeicher Welt im Leerlauf
  nachtMb: 270, // ab 1.18.0: Welt bei Nacht (gemessen 225 MB; Vorschlag Claude, mit Luft wie bei der Welt am Tag)
  menueMb: 160, // jedes Menü (ab 1.17.1: Welt hinter Vollfenstern aus, vorher 280)
  karteMb: 260, // große legendäre Karte (Jesus); ab 1.17.1, vorher 330
  wechselMb: 140, // ab 1.17.3: Spitze beim Blättern Sammlung ↔ Karte (Welt bleibt versteckt; gemessen 92 MB, vorher 178 MB)
  knotenLeck: 60, // Knoten mehr nach 15× auf/zu
  listenerLeck: 10,
  weltCpu: 60, // % CPU im Leerlauf (ohne Drosselung)
};
const MENUES = [['Charaktere', '[data-leiste="charaktere"]'], ['Ministries', '[data-leiste="ministries"]'], ['Shop', '[data-leiste="shop"]'], ['Erfolge', '[data-leiste="erfolge"]']];
const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; };
const DROSSEL = Number(arg('--drossel') || 1);
const DETAILS = process.argv.includes('--details');
const TYPEN = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp3': 'audio/mpeg' };

let playwright;
try { playwright = createRequire(import.meta.url)('playwright'); } catch {
  try { playwright = createRequire('/opt/node22/lib/node_modules/x.js')('playwright'); } catch {
    console.error('Playwright fehlt – der Leistungs-Check läuft nur dort, wo Playwright + Chromium installiert sind.'); process.exit(2);
  }
}

// Spielstand eines fortgeschrittenen Spielers: alle Karten Level 10, alle Ministries gebaut
async function reicherStand() {
  const { MINISTRIES } = await import(join(WURZEL, 'js/inhalte/ministries/index.js'));
  const { ALLE_CHARAKTERE } = await import(join(WURZEL, 'js/inhalte/mitarbeiter/index.js'));
  const { neuerLauf, neuDauerhaft, ergaenzen } = await import(join(WURZEL, 'js/logik/speicher.js'));
  const d = neuDauerhaft(MINISTRIES);
  for (const id of Object.keys(d.karten)) d.karten[id] = { level: 10, frei: true, anzahl: 5 };
  for (const c of ALLE_CHARAKTERE) d.mitarbeiter[c.id] = { level: 10, anzahl: 3 };
  d.prestige = 30; d.segen = 500;
  const lauf = neuerLauf(MINISTRIES, MINISTRIES.filter((m) => m.start !== false).map((m) => m.id));
  ergaenzen(lauf, d, MINISTRIES);
  for (const id of lauf.plaetze) lauf.ministries[id].stufe = 150;
  lauf.spenden = 1e30;
  return { idlechurch_lauf: JSON.stringify(lauf), idlechurch_dauerhaft: JSON.stringify(d), idlechurch_zuletzt: String(Date.now()), idlechurch_version_gesehen: '9.9.9' };
}

const server = createServer(async (a, b) => {
  const p = normalize(decodeURIComponent(new URL(a.url, 'http://x').pathname)).replace(/^([/\\])+/, '') || 'index.html';
  let daten;
  try { daten = await readFile(join(WURZEL, p)); } catch { b.writeHead(404).end(); return; }
  b.writeHead(200, { 'content-type': TYPEN[extname(p)] || 'application/octet-stream' }).end(daten);
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const adresse = `http://127.0.0.1:${server.address().port}/index.html`;

const browser = await playwright.chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block', deviceScaleFactor: 3 });
const seite = await ctx.newPage();
const fehler = [];
seite.on('pageerror', (e) => fehler.push(e.message.slice(0, 160)));
await seite.route((u) => u.hostname !== '127.0.0.1', (r) => r.abort());
const cdp = await ctx.newCDPSession(seite);
await cdp.send('Performance.enable');
await seite.goto(adresse);
const stand = await reicherStand();
await seite.evaluate((s) => { localStorage.clear(); for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); }, stand);
await seite.reload();
await seite.waitForSelector('#leiste .leiste-knopf');
await seite.waitForTimeout(6000);
if (DROSSEL > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: DROSSEL });
await cdp.send('LayerTree.enable');
let ebenen = [];
cdp.on('LayerTree.layerTreeDidChange', (e) => { if (e.layers) ebenen = e.layers; });
const metriken = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));

const ergebnisse = [];
async function messen(name, grenze, ms = 3000) {
  await seite.waitForTimeout(600);
  const a = await metriken();
  await seite.waitForTimeout(ms);
  const b = await metriken();
  const zeichnend = ebenen.filter((l) => l.drawsContent);
  const mb = Math.round(zeichnend.reduce((s, l) => s + l.width * l.height, 0) * 9 * 4 / 1e6);
  const cpu = Math.round((b.TaskDuration - a.TaskDuration) / (ms / 1000) * 100);
  const anim = await seite.evaluate(() => document.getAnimations().filter((x) => x.playState === 'running').length);
  const zeile = { name, mb, grenze, ebenen: zeichnend.length, cpu, anim, ok: mb <= grenze };
  ergebnisse.push(zeile);
  if (DETAILS) {
    const gruppen = {};
    for (const l of zeichnend) {
      let k = '?';
      try { k = (await cdp.send('LayerTree.compositingReasons', { layerId: l.layerId })).compositingReasonIds.slice(0, 2).join(','); } catch { /* Ebene inzwischen weg: Grund bleibt „?“ */ }
      gruppen[k] = (gruppen[k] || 0) + l.width * l.height * 36 / 1e6;
    }
    console.log(`  ${name}:`, Object.entries(gruppen).sort((x, y) => y[1] - x[1]).slice(0, 6).map(([k, v]) => `${k} ${Math.round(v)} MB`).join(' · '));
  }
  return zeile;
}
const klicken = (sel) => seite.evaluate((s) => document.querySelector(s)?.click(), sel);
const schliessen = () => seite.evaluate(() => document.querySelector('.fenster .schliessen, .schliessen, [data-schliessen]')?.click());

const welt = await messen('Welt (Leerlauf)', GRENZEN.weltMb, 5000);
for (const [name, sel] of MENUES) {
  if (!(await seite.locator(sel).count())) continue;
  await klicken(sel); await seite.waitForTimeout(1200);
  await messen('Menü ' + name, GRENZEN.menueMb);
  await schliessen(); await seite.waitForTimeout(700);
}
// ab 1.18.0: dieselbe Welt bei Nacht (Dunkelheit, Fensterlichter, Lichterketten, Nacht-Deko liegen als eigene Ebene über der Welt)
await seite.evaluate(() => { document.documentElement.classList.add('tz-sofort'); document.documentElement.dataset.tageszeit = 'nacht'; });
await seite.waitForTimeout(1500);
await messen('Welt (Nacht)', GRENZEN.nachtMb);
// die Nacht-Ebene muss unter einem Vollfenster aus sein (vor 1.18.0: 138 MB statt 78 MB)
await klicken('[data-leiste="charaktere"]'); await seite.waitForTimeout(1200);
await messen('Menü Charaktere (Nacht)', GRENZEN.menueMb);
await schliessen(); await seite.waitForTimeout(700);
await seite.evaluate(() => { delete document.documentElement.dataset.tageszeit; });
await seite.waitForTimeout(1500);
await seite.evaluate(() => document.documentElement.classList.remove('tz-sofort'));
await klicken('[data-leiste="charaktere"]'); await seite.waitForTimeout(1200);
if (await seite.locator('[data-karte-charakter="jesus"]').count()) {
  await klicken('[data-karte-charakter="jesus"]'); await seite.waitForTimeout(2000);
  await messen('Karte Jesus (legendär)', GRENZEN.karteMb);
}
await schliessen(); await seite.waitForTimeout(500); await schliessen(); await seite.waitForTimeout(800);

// ab 1.17.3: Blättern Sammlung ↔ Karte ↔ Sammlung, alle 60 ms gemessen. Die Absturz-Berichte zu 1.17.0 kamen genau hier
// (erste Minute, schnelles Wechseln); die Messungen oben sehen das nicht, weil sie jedes Menü in Ruhe messen.
await klicken('[data-leiste="charaktere"]'); await seite.waitForTimeout(1200);
{
  const jetztMb = () => Math.round(ebenen.filter((l) => l.drawsContent).reduce((s, l) => s + l.width * l.height, 0) * 9 * 4 / 1e6);
  let spitze = 0;
  const proben = async () => { for (let i = 0; i < 8; i++) { await seite.waitForTimeout(60); spitze = Math.max(spitze, jetztMb()); } };
  for (let r = 0; r < 6; r++) {
    await seite.evaluate((i) => document.querySelectorAll('[data-karte-charakter]')[i]?.click(), r); await proben();
    await seite.evaluate(() => document.querySelector('[data-zurueck]')?.click()); await proben();
  }
  ergebnisse.push({ name: 'Wechsel Sammlung ↔ Karte', mb: spitze, grenze: GRENZEN.wechselMb, ebenen: '–', cpu: null, anim: '–', ok: spitze <= GRENZEN.wechselMb });
  // ab 1.46.0: schnell durch die großen Karten wischen, von hinten (dort stehen die Legendären und Epischen mit großen Bildern)
  spitze = 0;
  const finger = (type, x) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: 420 }] });
  const name = () => seite.evaluate(() => document.querySelector('.blatt .tcg-karte')?.getAttribute('class') + document.querySelector('.blatt .tcg-karte')?.textContent);
  await seite.evaluate(() => [...document.querySelectorAll('.blatt [data-karte-charakter]')].at(-1)?.click()); await proben();
  let gewischt = 0;
  for (let r = 0; r < 20; r++) {
    const vorher = await name();
    await finger('touchStart', 100); await finger('touchMove', 160); await finger('touchMove', 300); await finger('touchEnd');
    await proben();
    if (await name() !== vorher) gewischt++;
  }
  ergebnisse.push({ name: `Karten wischen (${gewischt}×)`, mb: spitze, grenze: GRENZEN.karteMb, ebenen: '–', cpu: null, anim: '–', ok: spitze <= GRENZEN.karteMb && gewischt >= 15 });
}
await schliessen(); await seite.waitForTimeout(800);

// Lecks: 15× Charaktere auf/zu
await cdp.send('HeapProfiler.collectGarbage');
const vor = await metriken();
for (let i = 0; i < 15; i++) { await klicken('[data-leiste="charaktere"]'); await seite.waitForTimeout(350); await schliessen(); await seite.waitForTimeout(300); }
await seite.waitForTimeout(800);
await cdp.send('HeapProfiler.collectGarbage');
const nach = await metriken();
const knoten = Math.round(nach.Nodes - vor.Nodes);
const listener = Math.round(nach.JSEventListeners - vor.JSEventListeners);

await browser.close(); server.close();

console.log(`\nLeistungs-Check (390×844, dpr 3${DROSSEL > 1 ? `, CPU ${DROSSEL}× gedrosselt` : ''})\n`);
console.log('Ansicht'.padEnd(28), 'Grafik'.padStart(8), 'Grenze'.padStart(8), 'Ebenen'.padStart(7), 'CPU'.padStart(6), 'Anim.'.padStart(6));
for (const z of ergebnisse) console.log(`${z.ok ? '✓' : '✗'} ${z.name.padEnd(26)}`, `${z.mb} MB`.padStart(8), `${z.grenze} MB`.padStart(8), String(z.ebenen).padStart(7), (z.cpu === null ? '–' : `${z.cpu}%`).padStart(6), String(z.anim).padStart(6));
const probleme = ergebnisse.filter((z) => !z.ok).map((z) => `${z.name}: ${z.mb} MB > ${z.grenze} MB`);
if (knoten > GRENZEN.knotenLeck) probleme.push(`Leck: ${knoten} Knoten mehr nach 15× auf/zu`);
if (listener > GRENZEN.listenerLeck) probleme.push(`Leck: ${listener} Listener mehr nach 15× auf/zu`);
if (DROSSEL === 1 && welt.cpu > GRENZEN.weltCpu) probleme.push(`Welt im Leerlauf: ${welt.cpu} % CPU > ${GRENZEN.weltCpu} %`);
if (fehler.length) probleme.push(`Fehler im Spiel: ${[...new Set(fehler)].join(' | ')}`);
console.log(`\nLecks (15× auf/zu): Knoten ${knoten >= 0 ? '+' : ''}${knoten}, Listener ${listener >= 0 ? '+' : ''}${listener}`);
console.log(probleme.length ? `\nROT:\n- ${probleme.join('\n- ')}` : '\nGRÜN – alle Grenzen eingehalten.');
process.exit(probleme.length ? 1 : 0);
