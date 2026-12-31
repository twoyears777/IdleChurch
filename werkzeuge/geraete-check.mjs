// Geräte-Check (ab 0.31.0): öffnet das Spiel in mehreren Handy-Größen (u. a. Samsung A40 = 360 px, A16 = 384 px),
// tippt alle Menüs an und meldet
//   • Ersatzschrift – Text, der nicht mit den eigenen Schriften (Nunito, Lilita One, Cinzel, Almendra) gemalt wird (z. B. Emojis, Sonderzeichen),
//   • Überlauf     – Bausteine, die seitlich aus dem Bildschirm ragen,
//   • Leiste       – untere Leiste nicht bündig am Bildschirmrand (auch als Android-Homebildschirm-App).
// Aufruf: npm run geraete            (vor jedem Release; Ende mit Fehlercode, wenn etwas gemeldet wird)
//         npm run geraete -- --teil=1/3  nur ein Teil der Geräte (mehrere Teile gleichzeitig = schneller)
//         npm run geraete -- --bilder   speichert zusätzlich Screenshots (Ordner wird am Ende genannt)
// Braucht Playwright + Chromium (in Claude-Code-Sitzungen vorhanden). Kein Teil des Spiels, steht nicht in dateien.json.
// Grenzen: frischer Spielstand (wenige Karten, kein Event-Lauf), Chromium statt echtem Samsung-Browser.
import { createServer } from 'node:http';
import { readFile, mkdtemp } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const WURZEL = fileURLToPath(new URL('..', import.meta.url));
const MIT_BILDERN = process.argv.includes('--bilder');
const EIGENE_SCHRIFTEN = /Nunito|Lilita|Cinzel|Almendra/; // Cinzel, Almendra ab 1.37.0 (Leisten, Quests)
// Bekannte Symbole, die es in Nunito/Lilita One nicht gibt und die das Handy mit seiner eigenen Schrift malt
// (sehen je nach Gerät leicht anders aus). Sie zählen nur als Hinweis; alles andere ist ein Fehler.
const BEKANNTE_SYMBOLE = /[∞]/g; // ✕ ▲ ▼ ▸ ▾ ✓ sind seit 0.31.0 gezeichnet (design/aussehen.js)
const NUR_TEXT = /^[\u0020-\u024F–—„“”‚‘’…€]*$/;

// Name, Breite, sichtbare Höhe, Bildschirmhöhe (für die Homebildschirm-App), Android?
const ALLE_GERAETE = [
  ['Samsung A40 (360)', 360, 756, 780, true],
  ['Samsung A16 (384)', 384, 824, 854, true],
  ['iPhone (390)', 390, 844, 844, false],
  ['iPhone Pro Max (440)', 440, 956, 956, false],
];
// --teil=1/3: nur jedes dritte Gerät ab dem ersten – so laufen mehrere Teile gleichzeitig (ab 1.37.0)
const [TEIL, TEILE] = (/--teil=(\d+)\/(\d+)/.exec(process.argv.join(' ')) || [0, 1, 1]).slice(1).map(Number);
const GERAETE = ALLE_GERAETE.filter((_, i) => i % TEILE === TEIL - 1);
// Menüs: Name und Knopf, der sie öffnet (fehlt/versteckt der Knopf, wird das Menü übersprungen)
const MENUES = [
  ['Start', null],
  ['Ministries', '[data-leiste="ministries"]'],
  ['Charaktere', '[data-leiste="charaktere"]'],
  ['Shop', '[data-leiste="shop"]'],
  ['Erfolge', '[data-leiste="erfolge"]'],
  ['Einstellungen', '.einstellungen-knopf'],
  ['Spenden', '[data-kopf="spenden"]'],
  ['Prestige', '[data-kopf="prestige"]'],
  ['Rangliste', '[data-leiste="rangliste"]'],
  ['Pass', '.pass-knopf'],
  ['Event', '.event-knopf'],
  ['Truhenkauf', ['[data-leiste="shop"]', '[data-truhe]']], // ab 0.32.0: Bestätigungsfenster (mehrere Knöpfe nacheinander)
  ['Neuer Durchlauf', null, 'auswahl'], // ab 0.35.0: Seite nach dem Prestige (eigener Spielstand, muss am Ende stehen)
];

// ab 0.35.0: Spielstand direkt nach einem Prestige (Prestige 20, 3 Prüfungen, Josua Lv. 5) für „Neuer Durchlauf“
async function auswahlSpielstand() {
  const { MINISTRIES } = await import(new URL('../js/inhalte/ministries/index.js', import.meta.url));
  const { neuerLauf, neuDauerhaft, ergaenzen, startMitarbeiter } = await import(new URL('../js/logik/speicher.js', import.meta.url));
  const S = await import(new URL('../js/logik/spiel.js', import.meta.url));
  let x = 7; const zufall = () => { x = (x * 9301 + 49297) % 233280; return x / 233280; };
  const z = { lauf: neuerLauf(MINISTRIES, MINISTRIES.filter((m) => m.start !== false).map((m) => m.id)), dauerhaft: neuDauerhaft(MINISTRIES) };
  ergaenzen(z.lauf, z.dauerhaft, MINISTRIES); startMitarbeiter(z.lauf, z.dauerhaft);
  for (const id of ['senioren', 'krabbelgruppe', 'jungschar']) z.dauerhaft.karten[id].frei = true;
  z.dauerhaft.prestige = 30; z.dauerhaft.mitarbeiter.josua = { level: 5, anzahl: 0 };
  // ab 0.45.0: ohne Prestige-Stufe machte S.prestige nichts – die Seite „Neuer Durchlauf“ wurde nie geöffnet
  const { REGELN } = await import(new URL('../js/inhalte/regeln.js', import.meta.url));
  for (const id of z.lauf.plaetze) z.lauf.ministries[id].stufe = REGELN.prestigeAbStufe;
  if (!S.prestige(z, MINISTRIES, zufall)) throw new Error('Spielstand „Neuer Durchlauf“: Prestige nicht möglich');
  // ab 1.4.0: zwei Vorlagen, damit der Abschnitt „Vorlagen“ mit geprüft wird (langer Name = Überlauf-Test)
  z.dauerhaft.vorlagen = [{ name: 'Schnell durch', ministries: z.lauf.plaetze, charaktere: [] },
    { name: 'Mega-Kombi Langname!', ministries: z.lauf.plaetze.slice(0, 3), charaktere: [] }];
  return { idlechurch_lauf: JSON.stringify(z.lauf), idlechurch_dauerhaft: JSON.stringify(z.dauerhaft),
    idlechurch_zuletzt: String(Date.now()), idlechurch_version_gesehen: '9.9.9' };
}
const TYPEN = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff': 'font/woff' };

function playwrightLaden() {
  try { return createRequire(import.meta.url)('playwright'); }
  catch { console.error('Playwright fehlt – der Geräte-Check läuft nur dort, wo Playwright + Chromium installiert sind.'); process.exit(2); }
}

function serverStarten() {
  const server = createServer(async (anfrage, antwort) => {
    const pfad = normalize(decodeURIComponent(new URL(anfrage.url, 'http://x').pathname)).replace(/^([/\\])+/, '') || 'index.html';
    try {
      const inhalt = await readFile(join(WURZEL, pfad));
      antwort.writeHead(200, { 'content-type': TYPEN[extname(pfad)] || 'application/octet-stream' }).end(inhalt);
    } catch { antwort.writeHead(404).end(); }
  });
  return new Promise((fertig) => server.listen(0, '127.0.0.1', () => fertig(server)));
}

// Läuft im Browser: Überlauf und Leiste messen
function messenImBrowser() {
  const breite = window.innerWidth;
  const abgeschnitten = (e) => { // liegt in einem Bereich, der seitlich abschneidet oder scrollt → kein Fehler
    for (let p = e.parentElement; p; p = p.parentElement) if (getComputedStyle(p).overflowX !== 'visible') return true;
    return false;
  };
  const ueberlauf = [];
  for (const e of document.querySelectorAll('#kopf *, #leiste *, #ebene *, body > :not(#welt):not(#kopf):not(#leiste):not(#ebene):not(script)')) {
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height || getComputedStyle(e).visibility === 'hidden') continue;
    if ((r.right > breite + 1 || r.left < -1) && !abgeschnitten(e) && !e.closest('[aria-hidden="true"]')) {
      ueberlauf.push(`${e.tagName.toLowerCase()}.${String(e.className).split(' ')[0]} (${Math.round(r.left)}…${Math.round(r.right)} px)`);
    }
  }
  const leiste = document.querySelector('#leiste').getBoundingClientRect();
  return { ueberlauf: [...new Set(ueberlauf)].slice(0, 6), seiteZuBreit: document.documentElement.scrollWidth > breite + 1,
    leisteVersatz: Math.round(leiste.bottom - window.innerHeight) };
}

// Welche Schrift malt den Text wirklich? (Chrome-Protokoll, pro sichtbarem Textstück)
async function ersatzschriften(seite, cdp) {
  await seite.evaluate(() => {
    let nr = 0;
    const lauf = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let k = lauf.nextNode(); k; k = lauf.nextNode()) {
      const e = k.parentElement;
      if (!k.nodeValue.trim() || !e || e.closest('script, style')) continue;
      const r = e.getBoundingClientRect();
      if (r.width && r.height) e.setAttribute('data-gc', String(nr++));
    }
  });
  const { root } = await cdp.send('DOM.getDocument', { depth: 0 });
  const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: '[data-gc]' });
  const fremd = new Map();
  for (const nodeId of nodeIds) {
    const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId }).catch(() => ({ fonts: [] }));
    const andere = fonts.filter((f) => !EIGENE_SCHRIFTEN.test(f.familyName)).map((f) => f.familyName);
    if (!andere.length) continue;
    const { outerHTML } = await cdp.send('DOM.getOuterHTML', { nodeId });
    const text = outerHTML.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 28);
    const klasse = (/class="([^" ]*)/.exec(outerHTML) || [])[1] || '?';
    const bekannt = BEKANNTE_SYMBOLE.test(text) && NUR_TEXT.test(text.replace(BEKANNTE_SYMBOLE, ''));
    BEKANNTE_SYMBOLE.lastIndex = 0;
    fremd.set(`„${text}“ (.${klasse}) → ${andere.join(', ')}`, bekannt);
  }
  await seite.evaluate(() => document.querySelectorAll('[data-gc]').forEach((e) => e.removeAttribute('data-gc')));
  return [...fremd].slice(0, 8).map(([text, bekannt]) => ({ text, bekannt }));
}

async function pruefen() {
  const { chromium } = playwrightLaden();
  const server = await serverStarten();
  const adresse = `http://127.0.0.1:${server.address().port}/index.html`;
  const bilder = MIT_BILDERN ? await mkdtemp(join(tmpdir(), 'idlechurch-geraete-')) : null;
  const browser = await chromium.launch();
  const meldungen = [];
  let geprueft = 0;
  const spielstaende = { auswahl: await auswahlSpielstand() };

  for (const [geraet, breite, hoehe, bildschirm, android] of GERAETE) {
    for (const alsApp of android ? [false, true] : [false]) {
      const ctx = await browser.newContext({ viewport: { width: breite, height: hoehe }, screen: { width: breite, height: bildschirm },
        isMobile: true, hasTouch: true, serviceWorkers: 'block', deviceScaleFactor: MIT_BILDERN ? 2 : 1 });
      // Android-Homebildschirm-App nachstellen: (display-mode: standalone) trifft zu, Bildschirm ist höher als das Fenster
      if (alsApp) await ctx.addInitScript(() => {
        const echt = window.matchMedia.bind(window);
        window.matchMedia = (q) => (/display-mode:\s*standalone/.test(q)
          ? { matches: true, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} } : echt(q));
      });
      const seite = await ctx.newPage();
      const cdp = await ctx.newCDPSession(seite);
      await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
      const fehler = [];
      seite.on('pageerror', (e) => fehler.push(e.message.slice(0, 100)));
      const name = geraet + (alsApp ? ', als App' : '');

      for (const [menue, knopf, stand] of alsApp ? MENUES.slice(0, 1) : MENUES) {
        if (stand) await seite.evaluate((s) => { localStorage.clear(); sessionStorage.clear(); for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); }, spielstaende[stand]);
        await seite.goto(adresse);
        await seite.waitForSelector('#leiste .leiste-knopf');
        await seite.evaluate(() => document.fonts.ready);
        await seite.waitForTimeout(700);
        let gefunden = true;
        for (const kn of knopf ? [].concat(knopf) : []) { // ab 0.32.0: auch mehrere Knöpfe nacheinander
          const k = seite.locator(kn).first();
          if (!(await k.count()) || !(await k.isVisible()) || !(await k.isEnabled())) { gefunden = false; break; }
          await seite.evaluate((s) => document.querySelector(s).click(), kn);
          await seite.waitForTimeout(600);
        }
        if (!gefunden) continue;
        if (stand) { // Update-Hinweis wegtippen, danach öffnet das Spiel die Seite selbst
          await seite.evaluate(() => document.querySelector('.meldung button')?.click());
          await seite.waitForTimeout(800);
        }
        geprueft++;
        const m = await seite.evaluate(messenImBrowser);
        const schrift = await ersatzschriften(seite, cdp);
        const ort = `${name} › ${menue}`;
        for (const s of schrift) meldungen.push(`${s.bekannt ? 'Hinweis' : 'Ersatzschrift'}  ${ort}: ${s.text}`);
        for (const u of m.ueberlauf) meldungen.push(`Überlauf       ${ort}: ${u}`);
        if (m.seiteZuBreit) meldungen.push(`Überlauf       ${ort}: Seite ist breiter als der Bildschirm`);
        if (m.leisteVersatz !== 0) meldungen.push(`Leiste         ${ort}: ${m.leisteVersatz} px ${m.leisteVersatz > 0 ? 'unter' : 'über'} dem Bildschirmrand`);
        if (bilder) await seite.screenshot({ path: join(bilder, `${breite}${alsApp ? '-app' : ''}-${menue.toLowerCase()}.png`) });
      }
      for (const f of new Set(fehler)) meldungen.push(`Skriptfehler   ${name}: ${f}`);
      await ctx.close();
    }
  }
  await browser.close();
  server.close();

  // gleiche Meldung auf mehreren Geräten nur einmal zeigen
  const gruppen = new Map();
  for (const m of meldungen) {
    const [, art, geraet, rest] = /^(\S+)\s+(.*?) › (.*)$/.exec(m) || [null, '', '', m];
    const schluessel = art ? `${art.padEnd(14)} ${rest}` : m;
    gruppen.set(schluessel, [...(gruppen.get(schluessel) || []), geraet]);
  }
  console.log(`Geräte-Check: ${geprueft} Ansichten geprüft (${GERAETE.map((g) => g[1]).join('/')} px).`);
  let fehlerZahl = 0;
  const symbole = new Set();
  for (const [m, geraete] of gruppen) {
    if (m.startsWith('Hinweis')) { (m.match(BEKANNTE_SYMBOLE) || []).forEach((z) => symbole.add(z)); continue; }
    fehlerZahl++;
    console.log(`✗ ${m}${geraete[0] ? `   [${[...new Set(geraete)].join(' | ')}]` : ''}`);
  }
  if (!fehlerZahl) console.log('✓ Keine unbekannte Ersatzschrift, kein Überlauf, Leiste überall bündig.');
  if (symbole.size) console.log(`• Hinweis: Symbole ${[...symbole].join(' ')} malt das Handy mit seiner eigenen Schrift (bekannt, kein Fehler).`);
  if (bilder) console.log(`Screenshots: ${bilder}`);
  process.exit(fehlerZahl ? 1 : 0);
}

pruefen();
