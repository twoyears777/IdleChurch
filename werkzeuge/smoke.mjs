// Smoke-Test: startet das Spiel im Browser (iPhone-Größe 390×844), lässt es ca. 30 s laufen und prüft
//   • keine Konsolenfehler / Seitenfehler,
//   • der Ladebildschirm (#laden, ab 0.60.0) verschwindet nach dem Start,
//   • es gibt einen Kauf-Knopf (.kauf-knopf) und ein Klick darauf geht ohne Fehler.
// Aufruf: npm run smoke            (Ende mit Fehlercode 1, wenn etwas schiefgeht; 2, wenn Playwright fehlt)
// Braucht Playwright + Chromium (in Claude-Code-Sitzungen vorhanden). Nicht Teil von `npm test` (CI hat evtl. keinen Browser).
// Kein Teil des Spiels, steht nicht in dateien.json.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const WURZEL = fileURLToPath(new URL('..', import.meta.url));
const LAUFZEIT_MS = 30000;
const TYPEN = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff': 'font/woff', '.woff2': 'font/woff2' };

function playwrightLaden() {
  try { return createRequire(import.meta.url)('playwright'); }
  catch { console.error('Playwright fehlt – der Smoke-Test läuft nur dort, wo Playwright + Chromium installiert sind.'); process.exit(2); }
}

function serverStarten() {
  const server = createServer(async (anfrage, antwort) => {
    const pfad = normalize(decodeURIComponent(new URL(anfrage.url, 'http://x').pathname)).replace(/^([/\\])+/, '') || 'index.html';
    if (pfad.startsWith('..')) return antwort.writeHead(403).end();
    try {
      const inhalt = await readFile(join(WURZEL, pfad));
      antwort.writeHead(200, { 'content-type': TYPEN[extname(pfad)] || 'application/octet-stream' }).end(inhalt);
    } catch { antwort.writeHead(404).end(); }
  });
  return new Promise((fertig) => server.listen(0, '127.0.0.1', () => fertig(server)));
}

async function pruefen() {
  const { chromium } = playwrightLaden();
  const server = await serverStarten();
  const adresse = `http://127.0.0.1:${server.address().port}/index.html`;
  const browser = await chromium.launch();
  const fehler = [];
  try {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
    const seite = await ctx.newPage();
    seite.on('pageerror', (e) => fehler.push(`Seitenfehler: ${e.message}`));
    seite.on('console', (m) => { if (m.type() === 'error') fehler.push(`Konsole: ${m.text()}`); });
    // Netzwerk (z. B. Supabase) gibt es im Smoke-Test nicht; Ladefehler fremder Hosts zählen nicht als Spielfehler
    await seite.route((u) => !['127.0.0.1', 'localhost'].includes(u.hostname), (r) => r.abort());
    await seite.goto(adresse, { waitUntil: 'load' });

    // ab 0.60.0: Ladebildschirm muss nach dem Start verschwinden (sonst bliebe das Spiel verdeckt/nicht antippbar)
    try { await seite.waitForFunction(() => !document.getElementById('laden'), null, { timeout: 8000 }); }
    catch { fehler.push('Ladebildschirm (#laden) ist nach 8 s noch da.'); }
    await seite.waitForTimeout(LAUFZEIT_MS);

    const knoepfe = await seite.locator('.kauf-knopf').count();
    if (!knoepfe) fehler.push('Kein .kauf-knopf gefunden.');
    else {
      // erst ein sichtbarer, kaufbarer Knopf; sonst irgendein sichtbarer (gesperrter Knopf: Klick darf nichts kaputt machen)
      const frei = seite.locator('.kauf-knopf:visible:not(:disabled)');
      const knopf = (await frei.count()) ? frei.first() : seite.locator('.kauf-knopf:visible').first();
      try { await knopf.click({ timeout: 5000, force: true }); await seite.waitForTimeout(500); }
      catch (e) { fehler.push(`Klick auf .kauf-knopf fehlgeschlagen: ${String(e.message).split('\n')[0]}`); }
    }
    console.log(`Smoke: ${LAUFZEIT_MS / 1000} s gelaufen, ${knoepfe} Kauf-Knöpfe.`);
  } finally {
    await browser.close();
    server.close();
  }
  // blockierte Fremd-Anfragen (Supabase u. ä.) melden den Browser-Fehler „Failed to load resource“ – das ist hier gewollt
  const echte = fehler.filter((f) => !/Failed to load resource|net::ERR_FAILED/.test(f));
  if (echte.length) {
    for (const f of echte) console.error('✗ ' + f);
    process.exit(1);
  }
  console.log('✓ Keine Konsolen-/Seitenfehler, Kauf-Knopf vorhanden und klickbar.');
}

pruefen().catch((e) => { console.error('✗ Smoke-Test abgestürzt:', e); process.exit(1); });
