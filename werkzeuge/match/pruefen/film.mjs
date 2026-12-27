// node film.mjs [Szene …] – zeichnet mit dem echten Zeichner nachgestellte Szenen Bild für Bild (Laufen, Drehen, Schießen, Zielring, Leben) und misst, wie ruhig sich alles bewegt
// Bilder nach $AUS (Voreinstellung /tmp/match-pruefen): film-<szene>.png
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const require = createRequire('/usr/lib/node_modules/'); let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = createRequire('/')('playwright')); }
const W = new URL('../../..', import.meta.url).pathname.replace(/\/$/, ''), S = (process.env.AUS || '/tmp/match-pruefen').replace(/\/?$/, '/'); fs.mkdirSync(S, { recursive: true });
const typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => { const u = q.url.split('?')[0]; if (u === '/film') { r.writeHead(200, { 'content-type': 'text/html' }); r.end('<link rel="stylesheet" href="/design/thema.css"><canvas></canvas>'); return; } fs.readFile(path.join(W, u), (f, d) => { r.writeHead(f ? 404 : 200, { 'content-type': typ[path.extname(u)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
const br = await chromium.launch(), s = await br.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 }), fehler = [];
s.on('pageerror', (e) => fehler.push(e.message)); s.on('console', (m) => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) fehler.push(m.text()); });
await s.goto(`http://localhost:${srv.address().port}/film`);
const bilder = await s.evaluate(async (nur) => {
  const { matchBildEinrichten } = await import('/js/ansicht/match.js'), L = await import('/js/logik/match.js'), { MATCH } = await import('/js/inhalte/match.js');
  await document.fonts.load('20px "Lilita One"').catch(() => 0);
  const bild = (n) => new Promise((ok) => { const b = new Image(); b.onload = () => ok([n, b]); b.src = `/assets/match/${n}.webp`; });
  const B = Object.fromEntries(await Promise.all((await (await fetch('/js/match.js')).text()).match(/const BILDER = \[(.*?)\]/s)[1].match(/\w+(?=')/g).map(bild)));
  const N = Object.fromEntries(await Promise.all(['mose', 'paulus', 'jakob', 'isaak', 'welle'].map(async (n) => [n, await (await fetch(`/assets/match/${n}.bin`)).arrayBuffer()])));
  const c = document.querySelector('canvas'), M = matchBildEinrichten(c, B, N, false); M.messen(844, 390);
  const w = { ...MATCH, karte: MATCH.karte.map((r) => r.replace(/[#SB]/g, '.')), manna: { ...MATCH.manna, stadt: [], alleSek: 999 } }, aus = {};
  const stand = (z) => ({ p: z.p.map((p) => ({ x: p.x, y: p.y })), g: new Map(z.g.map((g) => [g.id, { x: g.x, y: g.y }])) });
  // eine Szene: Stellung bauen, je Rechenschritt eine Eingabe, je Bild (60 je Sekunde) zeichnen, Ausschnitte nebeneinander kleben
  function szene(name, { arten, orte, leben = [3, 3], bilderJe, zahl, eingabe, ziel = () => null, schnitt = 230, reihe = 8, echt = false, vorher = () => {} }) {
    if (nur.length && !nur.includes(name)) return;
    const z = L.matchNeu(5, arten, echt ? MATCH : w); z.p.forEach((p, i) => { [p.x, p.y] = orte[i] || [2 + i, 2]; p.leben = leben[i] ?? 3; if (i > 1) p.platz = 9; }); vorher(z); M.neu(z);
    let alt = stand(z), rest = 0, zeit = 0, k = 0; const b = document.createElement('canvas'); b.width = reihe * schnitt; b.height = Math.ceil(zahl / reihe) * schnitt; const q = b.getContext('2d');
    for (let n = 0; k < zahl; n++) {
      rest += 0.5; if (rest >= 1) { rest--; alt = stand(z); L.matchSchritt(z, z.p.map((p, i) => ({ ...L.LEER, ...eingabe(z.t, i) }))); for (const e of z.ereignisse) M.ereignis(e); }
      zeit += 1 / 60; M.zeichnen(z, alt, rest, 1 / 60, zeit, ziel(n), 'Du');
      if (n >= 6 && (n - 6) % bilderJe === 0) { const f = Math.min(c.width, c.height * 1); q.drawImage(c, c.width / 2 - f * 0.31, c.height / 2 - f * 0.36, f * 0.62, f * 0.62, (k % reihe) * schnitt, Math.floor(k / reihe) * schnitt, schnitt - 3, schnitt - 3); k++; }
    }
    aus[name] = b.toDataURL('image/png');
  }
  const mitte = [[12, 12], [16, 10]];
  szene('laufen', { arten: ['mose', 'paulus'], orte: mitte, bilderJe: 3, zahl: 16, eingabe: (t, i) => (i ? {} : { lauf: 7, richtung: 32 }) });
  szene('paulus', { arten: ['paulus', 'mose'], orte: mitte, bilderJe: 3, zahl: 16, eingabe: (t, i) => (i ? {} : { lauf: 7, richtung: 0 }) });
  szene('drehen', { arten: ['mose', 'paulus'], orte: mitte, bilderJe: 2, zahl: 16, eingabe: (t, i) => (i ? {} : { lauf: 7, richtung: t < 6 ? 0 : 128 }) });
  szene('wurf-mose', { arten: ['mose', 'paulus'], orte: [[12, 12], [14.5, 13.5]], bilderJe: 2, zahl: 16, eingabe: (t, i) => (i ? {} : { lauf: 7, richtung: 128, feuer: t === 4 ? 2 : 0 }) });
  szene('wurf-paulus', { arten: ['paulus', 'mose'], orte: [[12, 12], [14.5, 13]], bilderJe: 2, zahl: 16, eingabe: (t, i) => (i ? {} : { feuer: t === 4 ? 2 : 0 }) });
  szene('ring', { arten: ['mose', 'paulus'], orte: [[11.2, 12], [16.6, 12.6]], leben: [3, 2], bilderJe: 14, zahl: 8, reihe: 4, schnitt: 460, eingabe: (t, i) => (i ? { lauf: 6, richtung: 128 } : {}) });
  szene('zielen', { arten: ['paulus', 'mose'], orte: [[11, 12], [14, 12.4]], bilderJe: 6, zahl: 8, reihe: 4, schnitt: 460, eingabe: () => ({}), ziel: (n) => ({ richtung: (n * 2) & 255, spezial: false }) });
  szene('leben', { arten: ['mose', 'paulus'], orte: [[12, 12.6], [14.2, 11.6]], leben: [1, 3], bilderJe: 8, zahl: 8, reihe: 4, schnitt: 460, eingabe: (t, i) => (i ? { lauf: 4, richtung: 200 } : { lauf: 7, richtung: 20, feuer: t === 12 ? 2 : 0 }) });
  szene('wand', { arten: ['paulus', 'mose'], orte: [[13, 6.4], [13, 2.6]], echt: true, bilderJe: 10, zahl: 8, reihe: 4, schnitt: 460, eingabe: () => ({}), ziel: (n) => ({ richtung: (150 + n) & 255, spezial: false }) });
  szene('kreisel', { arten: ['mose', 'paulus'], orte: mitte, bilderJe: 9, zahl: 16, eingabe: (t, i) => (i ? {} : { lauf: 7, richtung: (Math.floor(t / 4) * 118) & 255, feuer: t % 20 === 7 ? 2 : 0 }) });
  szene('busch', { arten: ['mose', 'paulus'], orte: [[13.2, 8], [20, 2.5]], echt: true, bilderJe: 8, zahl: 16, reihe: 8, eingabe: (t, i) => (i ? {} : { lauf: t < 26 ? 5 : 0, richtung: 0, feuer: t === 34 ? 1 : 0, ziel: 0 }) });
  szene('munition', { arten: ['mose', 'paulus'], orte: [[12, 12.6], [14.6, 11.8]], leben: [3, 2], bilderJe: 14, zahl: 8, reihe: 4, schnitt: 460, eingabe: (t, i) => ({ feuer: t % 21 === 5 && t < 60 - i * 25 ? 1 : 0, ziel: 192 }) });
  szene('jakob-lauf', { arten: ['jakob', 'isaak'], orte: [[12, 12], [14, 12]], bilderJe: 3, zahl: 16, eingabe: (t, i) => ({ lauf: 7, richtung: i ? 64 : 32 }) });
  szene('jakob-griff', { arten: ['jakob', 'mose'], orte: [[12, 12], [13.9, 12.5]], bilderJe: 2, zahl: 16, eingabe: (t, i) => (i ? {} : { feuer: t === 4 ? 2 : 0 }) });
  szene('jakob-fest', { arten: ['jakob', 'mose'], orte: [[12, 12], [15.6, 12.5]], bilderJe: 5, zahl: 16, reihe: 8, vorher: (z) => { z.p[0].spezial = 2; }, eingabe: (t, i) => (i ? { lauf: 7, richtung: 0 } : { spezial: t === 5 ? 2 : 0, feuer: t === 30 ? 2 : 0 }) });
  szene('jakob-zielen', { arten: ['jakob', 'mose'], orte: [[12, 12], [14, 12.5]], bilderJe: 10, zahl: 8, reihe: 4, schnitt: 460, vorher: (z) => { z.p[0].spezial = 2; }, eingabe: () => ({}), ziel: (n) => ({ richtung: (n * 2) & 255, weit: 9, spezial: n > 45 }) });
  szene('isaak-krug', { arten: ['isaak', 'mose'], orte: [[11, 12], [14.8, 12.8]], bilderJe: 5, zahl: 16, eingabe: (t, i) => (i ? { feuer: 0 } : { feuer: t === 4 ? 2 : 0 }) });
  szene('isaak-zielen', { arten: ['isaak', 'mose'], orte: [[11, 12], [14.6, 12.4]], bilderJe: 9, zahl: 8, reihe: 4, schnitt: 460, vorher: (z) => { z.p[0].spezial = 2; }, eingabe: () => ({}), ziel: (n) => ({ richtung: (n * 1.5) & 255, weit: 3 + n % 13, spezial: n > 45 }) });
  szene('isaak-gegner', { arten: ['mose', 'isaak'], orte: [[13, 6.4], [13, 2.4]], echt: true, bilderJe: 9, zahl: 8, reihe: 4, schnitt: 460, eingabe: (t, i) => (i ? { feuer: t === 4 ? 2 : 0 } : {}) });
  szene('brunnen', { arten: ['isaak', 'paulus'], orte: [[12, 12], [16.6, 12.2]], bilderJe: 16, zahl: 8, reihe: 4, schnitt: 460, vorher: (z) => { z.p[0].spezial = 2; z.p[0].vorrat = 0; z.p[1].vorrat = 0; }, eingabe: (t, i) => (i ? { lauf: t > 20 && t < 45 ? 7 : 0, richtung: 128 } : { spezial: t === 3 ? 1 : 0, ziel: 0 }) });
  return aus;
}, process.argv.slice(2));
for (const [n, d] of Object.entries(bilder)) fs.writeFileSync(`${S}film-${n}.png`, Buffer.from(d.split(',')[1], 'base64'));
console.log('Szenen', Object.keys(bilder).join(', '), 'Fehler:', fehler); await br.close(); srv.close();
