// node stoerung.mjs [Name …] – alles, was mitten in der Runde dazwischenkommen kann, gleichzeitig in mehreren Fenstern. Meldet OK oder FEHLER.
/* global runde, toene, steuerungStand, log */
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const require = createRequire('/usr/lib/node_modules/'); let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = createRequire('/')('playwright')); }
const W = new URL('../../..', import.meta.url).pathname.replace(/\/$/, ''), S = (process.env.AUS || '/tmp/match-pruefen').replace(/\/?$/, '/'); fs.mkdirSync(S, { recursive: true });
const typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json', '.woff': 'font/woff', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' };
// Nur für die Prüfung: Zugriff auf die laufende Runde und die gespielten Töne, feste Saat
const auf = (d) => String(d).replace("import { klangEinrichten, spielen } from './system/klang.js';", "import { klangEinrichten, spielen as echt } from './system/klang.js'; const spielen = (n) => { (globalThis.toene ||= []).push(n); echt(n); };")
  .replace('let wartend = [];', 'let wartend = []; Object.defineProperty(globalThis, "runde", { get: () => runde }); globalThis.steuerungStand = () => steuerung.stand;').replace('Date.now() & 0x7fffffff', '5');
const srv = http.createServer((q, r) => { const p = path.join(W, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(p, (f, d) => { if (f) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': typ[path.extname(p)] || 'application/octet-stream' }); r.end(p.endsWith('/js/match.js') ? auf(d) : d); } }); }).listen(0);
const port = srv.address().port, br = await chromium.launch();
const pruefen = (name, gut, mehr = '') => console.log(gut ? '  OK    ' : '  FEHLER', name, mehr);

async function fenster({ quer = true, ruhig = false, vorher = null, sperren = null, los = true } = {}) {
  const ctx = await br.newContext({ viewport: quer ? { width: 844, height: 390 } : { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, serviceWorkers: 'block', reducedMotion: ruhig ? 'reduce' : 'no-preference' });
  await ctx.route(/supabase/, (r) => r.abort()); if (sperren) await ctx.route(sperren.muster, (r) => (sperren.an ? r.abort() : r.continue()));
  await ctx.addInitScript(() => { try { if (!localStorage.getItem('gesetzt')) { localStorage.setItem('gesetzt', '1'); localStorage.setItem('idlechurch_schalter', JSON.stringify({ match: true })); localStorage.setItem('idlechurch_modus', 'match'); } } catch { /* gesperrt */ } });
  if (vorher) await ctx.addInitScript(vorher);
  const s = await ctx.newPage(); s.fehler = []; s.on('pageerror', (e) => s.fehler.push(e.message));
  await s.goto(`http://localhost:${port}/`); if (los) { await s.locator('[data-los]').tap(); await s.evaluate(() => document.querySelector('[data-hilfelos]')?.click()); await s.waitForFunction(() => globalThis.runde); }
  s.cdp = await ctx.newCDPSession(s); s.finger = (type, ...pts) => s.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id })) });
  return s;
}
const vor = (s, sek) => s.waitForFunction((t) => runde.z.t >= t * 30 || runde.z.ende, sek, { timeout: 60000 });
const lage = (s) => s.evaluate(() => ({ t: runde.z.t, pause: runde.pause, anlauf: runde.anlauf, x: runde.z.p[0].x, y: runde.z.p[0].y, lauf: !!steuerungStand().lauf }));

const faelle = {
  async drehen() {
    const s = await fenster(); await vor(s, 1); await s.finger('touchStart', [120, 290, 1]); await s.finger('touchMove', [160, 290, 1]); await s.waitForTimeout(200);
    pruefen('drehen: läuft vorher', (await lage(s)).lauf);
    await s.setViewportSize({ width: 390, height: 844 }); await s.waitForTimeout(400); const a = await lage(s); await s.waitForTimeout(400); const b = await lage(s);
    pruefen('drehen: hält an, Daumen losgelassen', a.pause && !a.lauf && a.t === b.t); await s.finger('touchEnd'); await s.screenshot({ path: S + 'gedreht.png' });
    await s.locator('[data-weiter]').tap(); await s.waitForTimeout(700); const c = await lage(s); await s.waitForTimeout(2600); const d = await lage(s);
    pruefen('Weiter: erst 3-2-1, dann geht es los', c.t === a.t && c.anlauf > 0 && d.t > a.t, `${c.t} ${d.t}`); pruefen('Weiter: Tipp-Ton', await s.evaluate(() => toene.at(-1) === 'tipp' || toene.filter((t) => t === 'tipp').length > 1));
    await s.setViewportSize({ width: 390, height: 800 }); await s.waitForTimeout(300); pruefen('kleine Größenänderung (Browserleiste) hält nicht an', !(await lage(s)).pause); return s;
  },
  async hintergrund() {
    const s = await fenster(); await vor(s, 1);
    await s.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); await s.waitForTimeout(300); const a = await lage(s); await s.waitForTimeout(800);
    await s.evaluate(() => { Object.defineProperty(document, 'hidden', { value: false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); await s.waitForTimeout(300); const b = await lage(s);
    pruefen('App im Hintergrund: Pause, nichts verpasst', a.pause && b.pause && a.t === b.t); return s;
  },
  async haenger() {
    const s = await fenster(); await vor(s, 1); const a = await lage(s);
    await s.evaluate(() => { const e = performance.now() + 2500; while (performance.now() < e); }); await s.waitForTimeout(150); const b = await lage(s);
    pruefen('langer Hänger: kein Vorspulen', b.t - a.t < 15, `${b.t - a.t} Schritte nach 2,5 s`); return s;
  },
  async abbruch() {
    const s = await fenster(); await vor(s, 0.5); await s.finger('touchStart', [120, 290, 1]); await s.finger('touchMove', [170, 290, 1]); await s.finger('touchStart', [170, 290, 1], [740, 290, 2]); await s.waitForTimeout(100);
    const v = await s.evaluate(() => runde.z.p[0].vorrat); await s.finger('touchCancel'); await s.waitForTimeout(250); const a = await s.evaluate(() => ({ lauf: steuerungStand().lauf, ziel: steuerungStand().ziel, v: runde.z.p[0].vorrat }));
    pruefen('Berührung abgebrochen: steht still, kein Schuss', !a.lauf && !a.ziel && a.v >= v);
    const vorrat = await s.evaluate(() => runde.z.p[0].vorrat); await s.finger('touchStart', [740, 290, 3]); await s.finger('touchEnd'); await s.waitForTimeout(150); pruefen('danach geht Schießen wieder', await s.evaluate((n) => runde.z.p[0].vorrat < n || !!runde.z.p[0].platz, vorrat)); return s;
  },
  async tippen() { // drei schnelle Tipps = drei Schüsse, der vierte lässt den Knopf wackeln, danach ist er grau und füllt sich wieder
    const s = await fenster(); await s.waitForTimeout(300); const klassen = () => s.evaluate(() => document.querySelector('.mt-stick.rechts').className), tipp = async () => { await s.finger('touchStart', [740, 290, 1]); await s.finger('touchEnd'); };
    await tipp(); const frueh = await klassen(); pruefen('vor dem Start: Knopf grau und wackelt', /leer/.test(frueh) && /wackelt/.test(frueh), frueh); await vor(s, 0.2);
    await s.evaluate(() => { toene.length = 0; runde.z.p.forEach((p, i) => { if (i) p.x = p.y = 2 + i; }); });
    for (let i = 0; i < 4; i++) { await tipp(); await s.waitForTimeout(70); } const k = await klassen(); await s.screenshot({ path: S + 'tippen-leer.png' }); await s.waitForTimeout(1700); const n = await s.evaluate(() => toene.filter((t) => t === 'matchWelle').length); await s.screenshot({ path: S + 'tippen-laedt.png' });
    pruefen('viermal schnell getippt: alle drei Schüsse fliegen, der vierte wackelt', n === 3 && /leer/.test(k) && /wackelt/.test(k), `${n} Schüsse, ${k}`); await s.waitForTimeout(1500); pruefen('danach lädt er nach', !/leer/.test(await klassen())); return s;
  },
  async verlassen() {
    const s = await fenster(); await s.waitForTimeout(300); await s.locator('[data-mt-pause]').tap(); await s.locator('[data-kirche]').tap(); await s.waitForFunction(() => !document.querySelector('.mt-buehne') && document.querySelector('#leiste')?.children.length, null, { timeout: 15000 });
    const zaehlen = () => s.evaluate(() => JSON.parse(localStorage.getItem('idlechurch_match') || '{}')); pruefen('vor dem Kampf gegangen: zählt nicht', !(await zaehlen()).offen);
    await s.evaluate(() => localStorage.setItem('idlechurch_modus', 'match')); await s.reload(); await s.locator('[data-los]').tap(); await s.evaluate(() => document.querySelector('[data-hilfelos]')?.click()); await s.waitForFunction(() => globalThis.runde); await vor(s, 1); await s.reload(); await s.waitForSelector('[data-los]');
    const z = await zaehlen(); pruefen('mitten im Kampf gegangen: Runde ohne Sieg', z.runden === 1 && z.siege === 0 && z.offen === false, JSON.stringify(z)); return s;
  },
  async speicher() {
    const s = await fenster({ vorher: () => { try { localStorage.setItem('idlechurch_match', '{kaputt'); } catch { /* egal */ } const e = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'idlechurch_match') throw new DOMException('voll', 'QuotaExceededError'); return e.call(this, k, v); }; } });
    await vor(s, 5); pruefen('Speicher kaputt und voll: spielt trotzdem', (await lage(s)).t >= 150); return s;
  },
  async bildfehlt() {
    const sperren = { muster: /paulus\.bin/, an: true }, s = await fenster({ sperren, los: false }); await s.waitForSelector('[data-nochmal]'); await s.screenshot({ path: S + 'fehlt.png' });
    sperren.an = false; await s.locator('[data-nochmal]').tap(); await s.waitForSelector('[data-los]'); pruefen('Bild fehlt: Hinweis, „Nochmal“ lädt nach', true); return s;
  },
  async grafikweg() { // iOS nimmt den Grafikspeicher weg und gibt ihn wieder
    const s = await fenster(); await vor(s, 2); // in der Pause wird nur viermal je Sekunde gezeichnet, auslesen geht nur im selben Bild: das beste aus 40 Bildern zählt
    const punkte = () => s.evaluate(() => new Promise((ok) => { let n = 0, meist = 0; const los = () => { const c = document.querySelector('canvas'), k = document.createElement('canvas'); k.width = k.height = 40; const q = k.getContext('2d'); q.drawImage(c, 0, 0, 40, 40); meist = Math.max(meist, new Set(q.getImageData(0, 0, 40, 40).data).size); if (++n < 40) requestAnimationFrame(los); else ok(meist); }; requestAnimationFrame(los); }));
    await s.evaluate(() => { const g = document.querySelector('canvas').getContext('webgl'); globalThis.weg = g.getExtension('WEBGL_lose_context'); globalThis.weg.loseContext(); }); await s.waitForTimeout(300); const p = (await lage(s)).pause;
    await s.evaluate(() => globalThis.weg.restoreContext()); await s.waitForTimeout(400); const n = await punkte(); await s.locator('[data-weiter]').tap(); await s.waitForTimeout(2200); await s.screenshot({ path: S + 'grafikweg.png' }); pruefen('Grafikspeicher weg: hält an, danach ist das Bild wieder da', p && n > 60 && !(await lage(s)).pause, `Farbwerte ${n}`); return s;
  },
  async ohnewebgl() {
    const s = await fenster({ los: false, vorher: () => { const e = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (a, ...r) { return a === 'webgl' ? null : e.call(this, a, ...r); }; } });
    await s.waitForSelector('[data-nochmal]', { timeout: 8000 }); pruefen('kein WebGL: Hinweis und Rückweg statt schwarzem Bild', await s.locator('[data-kirche]').count() === 1); s.fehler.length = 0; return s;
  },
  async schriftfehlt() { const s = await fenster({ sperren: { muster: /lilita.*woff/, an: true }, los: false }); await s.waitForSelector('[data-los]', { timeout: 8000 }); pruefen('Schrift fehlt: startet trotzdem', true); return s; },
  async ruhig() {
    const s = await fenster({ ruhig: true }); await vor(s, 9); await s.screenshot({ path: S + 'ruhig.png' }); pruefen('weniger Bewegung: läuft', true, `Übergänge ${await s.evaluate(() => getComputedStyle(document.querySelector('.mt-ansage')).transitionDuration)}`); return s;
  },
  async ausgeschieden() {
    const s = await fenster(); await vor(s, 0.5);
    await s.evaluate(() => { const hin = setInterval(() => { const [p, q] = runde.z.p; if (p.platz || runde.z.ende) { clearInterval(hin); return; } p.leben = 1; p.schutz = 0; p.x = q.x + (q.x < 16 ? 2 : -2); p.y = q.y; }, 100); }); // mit einem Leben direkt vor einen Bot gestellt
    await s.waitForSelector('[data-nochmal]', { timeout: 40000 }); await s.evaluate(() => { toene.length = 0; }); const a = await lage(s), schon = await s.evaluate(() => runde.z.ende);
    await s.waitForTimeout(6000); const t = await s.evaluate(() => toene), b = await lage(s); pruefen('nach dem Ausscheiden: still hinter dem Menü', !t.length && (schon || b.t > a.t) && await s.locator('.mt-hud').isHidden(), `Töne ${t.length}, läuft weiter ${b.t - a.t} Schritte`); return s;
  },
  async druecken() { // Finger drauf muss man sofort sehen
    const s = await fenster(); await vor(s, 0.3); await s.evaluate(() => { runde.z.p[0].spezial = 2; }); const ring = (q) => s.evaluate((x) => getComputedStyle(document.querySelector(x)).boxShadow, q), r0 = await ring('.mt-stick.rechts i'), mitte = await s.evaluate(() => { const r = document.querySelector('.mt-spezial').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
    await s.finger('touchStart', [740, 290, 1]); await s.waitForTimeout(90); const r1 = await ring('.mt-stick.rechts i'); await s.screenshot({ path: S + 'druck-angriff.png' }); await s.finger('touchEnd'); const g0 = await ring('.mt-spezial'); await s.finger('touchStart', [...mitte, 2]); await s.waitForTimeout(90); const g1 = await ring('.mt-spezial'); await s.screenshot({ path: S + 'druck-spezial.png' }); await s.finger('touchEnd');
    pruefen('Drücken sieht man sofort, bei Angriff und Spezial', r0 !== r1 && g0 !== g1); return s;
  },
  async schnellweg() { // gewonnen und in den 1,5 s bis zum Menü über die Pause zur Kirche: Der Sieg bleibt
    const s = await fenster(); await vor(s, 0.3); await s.evaluate(() => { runde.z.p.forEach((p, i) => { if (i) { p.leben = 1; p.platz = i + 1; } }); runde.z.p[1].platz = 0; runde.z.p[1].leben = 0; runde.z.p[0].platz = 1; runde.z.p[1].platz = 2; runde.z.ende = true; });
    await s.waitForTimeout(250); const vorMenue = !(await s.locator('[data-nochmal]').count()), b = await s.evaluate(() => JSON.parse(localStorage.getItem('idlechurch_match'))); pruefen('Sieg zählt sofort, auch wenn man vor dem Ende-Menü geht', vorMenue && b.siege === 1 && b.runden === 1, JSON.stringify(b));
    await s.waitForSelector('[data-nochmal]', { timeout: 8000 }); const c = await s.evaluate(() => JSON.parse(localStorage.getItem('idlechurch_match'))); pruefen('und nur einmal', c.runden === 1 && c.siege === 1); return s;
  },
  async pausefinger() { // Pause antippen, während der andere Daumen läuft: Das Handy schickt dann kein „click“
    const s = await fenster(); await vor(s, 0.5); const [x, y] = await s.evaluate(() => { const r = document.querySelector('.mt-pause').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
    await s.evaluate(() => { globalThis.log = []; for (const t of ['pointerdown', 'pointerup', 'pointercancel', 'click']) addEventListener(t, (e) => log.push(`${t} ${e.pointerId} ${e.target.className || e.target.tagName}`), true); });
    await s.finger('touchStart', [120, 290, 1]); await s.finger('touchMove', [160, 290, 1]); await s.finger('touchStart', [160, 290, 1], [x, y, 2]); await s.waitForTimeout(60); await s.finger('touchEnd', [x, y, 2]); await s.waitForTimeout(150); const p = await lage(s); await s.finger('touchEnd'); await s.waitForTimeout(400);
    pruefen('Pause mit dem zweiten Finger, während der Daumen läuft', p.pause && (await lage(s)).pause && await s.locator('[data-weiter]').count() === 1, await s.evaluate(() => log.join(', '))); return s;
  },
  async hingeladen() { // eine Datei antwortet nie: Nach ein paar Sekunden gibt es einen Rückweg
    const s = await fenster({ los: false, vorher: () => { const echt = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src'); Object.defineProperty(HTMLImageElement.prototype, 'src', { set(v) { if (!/fels0/.test(v)) echt.set.call(this, v); }, get() { return echt.get.call(this); } }); } });
    const frueh = await s.locator('.mt-ebene [data-kirche]').count(); await s.waitForSelector('.mt-ebene [data-kirche]', { timeout: 9000 }); pruefen('Laden hängt: „Zur Kirche“ erscheint', !frueh); return s;
  },
  async leertaste() { // PC: Pause angeklickt, mit Esc weiter, dann schießt die Leertaste und öffnet nicht wieder die Pause
    const s = await fenster(); await vor(s, 0.3); await s.locator('.mt-pause').click(); await s.waitForSelector('[data-weiter]'); await s.keyboard.press('Escape'); await s.waitForTimeout(3300); await s.keyboard.press(' '); await s.waitForTimeout(150); const a = await lage(s); pruefen('Leertaste nach der Pause öffnet sie nicht wieder', !a.pause && a.anlauf <= 0, JSON.stringify(a)); return s;
  },
  async tastatur() {
    const s = await fenster({ los: false }); await s.waitForSelector('[data-los]'); await s.keyboard.press('Tab'); await s.keyboard.press('ArrowDown'); await s.locator('[data-waehlen="paulus"]').focus(); await s.keyboard.press('Enter'); const f = await s.evaluate(() => document.activeElement.dataset.waehlen);
    await s.locator('[data-los]').focus(); await s.keyboard.press('Enter'); if (await s.$('[data-hilfelos]')) await s.keyboard.press('Enter'); await s.waitForFunction(() => globalThis.runde); await vor(s, 1); await s.keyboard.press('Escape'); await s.waitForTimeout(100); const p = (await lage(s)).pause, w = await s.evaluate(() => 'weiter' in document.activeElement.dataset);
    await s.keyboard.press('Escape'); await s.waitForTimeout(100); const q = await lage(s); pruefen('Tastatur: Fokus bleibt, Esc hält an und macht weiter', f === 'paulus' && p && w && !q.pause && q.anlauf > 0, JSON.stringify({ f, p, w, q })); return s;
  },
  async aussparung() {
    for (const quer of [true, false]) {
      const s = await fenster({ quer }); await s.cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: quer ? { left: 59, right: 59, bottom: 21, top: 0 } : { top: 59, bottom: 34, left: 0, right: 0 } }); await vor(s, 1);
      const o = await s.evaluate(() => { const r = (q) => document.querySelector(q).getBoundingClientRect(); return [r('.mt-pause'), r('.mt-spezial'), r('.mt-stick.rechts i')].map((x) => [x.left, x.top, x.right, x.bottom].map(Math.round)); });
      const gut = quer ? o[0][0] >= 59 && o[2][2] <= 844 - 59 && o[1][3] <= 390 - 21 : o[0][1] >= 59 && o[2][3] <= 844 - 34; pruefen(`Aussparung ${quer ? 'quer' : 'hochkant gedreht'}: Knöpfe daneben`, gut, JSON.stringify(o)); await s.screenshot({ path: `${S}aussparung-${quer ? 'quer' : 'hoch'}.png` }); if (s.fehler.length) pruefen('aussparung', false, s.fehler[0]); await s.context().close();
    }
  },
};
const namen = process.argv[2] ? process.argv.slice(2) : Object.keys(faelle);
for (let i = 0; i < namen.length; i += 4) await Promise.all(namen.slice(i, i + 4).map(async (n) => { try { const s = await faelle[n](); if (s) { if (s.fehler.length) pruefen(n, false, s.fehler[0]); await s.context().close(); } } catch (e) { pruefen(n, false, e.message.split('\n')[0]); } }));
await br.close(); srv.close();
