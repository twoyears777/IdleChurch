// Plan für die neue Karte „Jericho“ (Go Lukas 27.12.2026, gebaut in js/inhalte/match.js; hier kein Spielcode): baut den Entwurf aus einem Achtel, prüft ihn und zeichnet ihn.
// Aufruf: node werkzeuge/match/karte/plan.mjs [Ausgabe.png]
import { createRequire } from 'module'; import fs from 'fs';
const N = 32, frei = '.', mauer = '#', busch = 'B', stadt = 'S', platz = Array.from({ length: N }, () => Array(N).fill(frei));
// Alles nur für die linke obere Ecke angeben: [Zeichen, x, y, breit, hoch]. Gespiegelt an der Diagonale und auf alle vier Ecken gedreht, damit jeder Startplatz exakt dasselbe sieht.
const TEILE = [
  [mauer, 6, 8, 3, 1], [mauer, 8, 6, 1, 3],   // Winkel vor dem Start: niemand schießt dir am Anfang in die Ecke
  [mauer, 12, 4, 2, 1],                       // Riegel in der Gasse zwischen zwei Startplätzen, in der Mitte bleibt ein Tor
  [mauer, 9, 0, 1, 2],                        // Fels am Rand: Deckung auf dem Umweg außen herum
  [busch, 14, 1, 2, 2],                       // Versteck außen: Hinterhalt auf die Gasse
  [busch, 14, 7, 2, 2],                       // Versteck vor dem Stadttor
  [busch, 9, 9, 1, 1], [busch, 9, 10, 1, 1], [busch, 10, 9, 1, 1], // Versteck hinter dem Winkel
  [stadt, 11, 11, 5, 1],                      // Stadtmauer, fällt bei der siebten Posaune
  [mauer, 13, 13, 1, 1],                      // Säulen in der Stadt: Deckung im Finale
];
const setzen = (x, y, a) => { for (let k = 0; k < 4; k++) { platz[y][x] = a; platz[x][y] = a; [x, y] = [N - 1 - y, x]; } };
for (const [a, x, y, b, h] of TEILE) for (let i = 0; i < b; i++) for (let j = 0; j < h; j++) setzen(x + i, y + j, a);
const START = [[4, 4], [27, 4], [27, 27], [4, 27]], zu = (x, y, offen) => x < 0 || y < 0 || x >= N || y >= N || platz[y][x] === mauer || (!offen && platz[y][x] === stadt);

// ---------- Prüfen ----------
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (platz[y][x] !== platz[x][N - 1 - y] || platz[y][x] !== platz[x][y]) throw new Error(`nicht gleich: ${x}/${y}`);
const wege = (sx, sy, offen) => { const w = new Map([[sx + sy * N, 0]]), q = [[sx, sy]]; for (const [x, y] of q) for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const a = x + dx, b = y + dy; if (zu(a, b, offen) || zu(a, y, offen) || zu(x, b, offen)) continue; const l = w.get(x + y * N) + Math.hypot(dx, dy), k = a + b * N; if (!(w.get(k) <= l)) { w.set(k, l); q.push([a, b]); } } return w; };
const sieht = (x0, y0, x1, y1, offen) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 8); for (let i = 1; i < n; i++) if (zu(Math.floor(x0 + (x1 - x0) * i / n), Math.floor(y0 + (y1 - y0) * i / n), offen)) return false; return true; };
const zahl = (a) => platz.flat().filter((c) => c === a).length, tempo = 3.6, w0 = wege(4, 4, false), w1 = wege(4, 4, true), laufbar = platz.flat().filter((c) => c === frei || c === busch).length, innen = 64 - 4;
let sack = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!zu(x, y, true) && [[1, 0], [0, 1], [-1, 0], [0, -1]].filter(([a, b]) => zu(x + a, y + b, true)).length >= 3) sack++;
let eng = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (w0.has(x + y * N) && ((zu(x - 1, y, false) && zu(x + 1, y, false)) || (zu(x, y - 1, false) && zu(x, y + 1, false)))) eng++;
console.log(`Mauern ${(zahl(mauer) / N / N * 100).toFixed(1)} %, Stadtmauer ${(zahl(stadt) / N / N * 100).toFixed(1)} %, Büsche ${(zahl(busch) / N / N * 100).toFixed(1)} % der Fläche; Sackgassen ${sack}, Stellen schmaler als zwei Felder ${eng}`);
console.log(`erreichbar vor der siebten Posaune ${w0.size} von ${laufbar - innen}, danach ${w1.size} von ${laufbar + zahl(stadt)}`);
console.log(`Weg zum nächsten Startplatz ${(w0.get(27 + 4 * N) / tempo).toFixed(1)} s, gegenüber ${(w0.get(27 + 27 * N) / tempo).toFixed(1)} s, zum Stadttor-Busch ${(w0.get(14 + 8 * N) / tempo).toFixed(1)} s, in die Mitte (Mauer weg) ${(w1.get(15 + 15 * N) / tempo).toFixed(1)} s`);
console.log(`Startplätze sehen sich: ${START.slice(1).map(([x, y]) => sieht(4.5, 4.5, x + 0.5, y + 0.5, false)).join(', ')}`);
let lang = 0, summe = 0, n = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!zu(x, y, false) && w0.has(x + y * N)) for (let k = 0; k < 16; k++) { let l = 0; while (l < 40 && !zu(Math.floor(x + 0.5 + Math.cos(k * Math.PI / 8) * l), Math.floor(y + 0.5 + Math.sin(k * Math.PI / 8) * l), false)) l += 0.25; summe += l; n++; if (l > 12) lang++; }
console.log(`freie Sicht im Schnitt ${(summe / n).toFixed(1)} Felder, länger als 12 Felder in ${(lang / n * 100).toFixed(0)} % der Richtungen (Reichweite der Schüsse: 5 bis 6)`);
fs.writeFileSync(new URL('./karte.txt', import.meta.url), platz.map((r) => r.join('')).join('\n') + '\n');

// ---------- Zeichnen ----------
const aus = process.argv[2]; if (!aus) process.exit();
const F = 22, farbe = { boden: '#eec287', gitter: 'rgba(120,70,30,.10)', mauer: '#b9683a', kante: '#7d3f1f', busch: '#4fae4e', buschK: '#2c7a35', stadt: '#d9b27a', stadtK: '#8a6236', staub: 'rgba(190,112,58,.35)' };
const ziegel = (x, y, a, offen) => (a === mauer ? `<rect x="${x * F}" y="${y * F}" width="${F}" height="${F}" fill="${farbe.mauer}" stroke="${farbe.kante}" stroke-width="2"/>` : a === busch ? `<circle cx="${(x + 0.5) * F}" cy="${(y + 0.5) * F}" r="${F * 0.62}" fill="${farbe.busch}" stroke="${farbe.buschK}" stroke-width="2"/>`
  : a === stadt ? (offen ? ((x * 7 + y * 3) % 3 ? `<circle cx="${(x + 0.3 + (x * 5 % 4) / 10) * F}" cy="${(y + 0.5) * F}" r="${F * 0.16}" fill="${farbe.stadt}" stroke="${farbe.stadtK}" stroke-width="1.5"/>` : '') : `<rect x="${x * F}" y="${y * F}" width="${F}" height="${F}" fill="${farbe.stadt}" stroke="${farbe.stadtK}" stroke-width="2.5"/><path d="M${x * F} ${(y + 0.5) * F}h${F}M${(x + 0.5) * F} ${y * F}v${F / 2}" stroke="${farbe.stadtK}" stroke-width="1.5"/>`) : '');
const manna = (x, y) => `<circle cx="${x * F}" cy="${y * F}" r="11" fill="#fff6d2" stroke="#3a2314" stroke-width="3"/><circle cx="${x * F}" cy="${y * F}" r="5" fill="#f2c230"/>`;
const start = START.map(([x, y], i) => `<circle cx="${(x + 0.5) * F}" cy="${(y + 0.5) * F}" r="15" fill="${['#25e0a0', '#ff5a4d', '#ff5a4d', '#ff5a4d'][i]}" stroke="#3a2314" stroke-width="3"/><text x="${(x + 0.5) * F}" y="${(y + 0.5) * F + 5}" text-anchor="middle" font-size="13" fill="#3a2314">${i ? 'Bot' : 'Du'}</text>`).join('');
const karte = (offen) => { const G = N * F, linien = Array.from({ length: N + 1 }, (_, i) => `M${i * F} 0V${G}M0 ${i * F}H${G}`).join(''), m = G / 2;
  return `<svg width="${G}" height="${G}" viewBox="0 0 ${G} ${G}"><rect width="${G}" height="${G}" fill="${farbe.boden}"/><path d="${linien}" stroke="${farbe.gitter}"/>${offen ? '' : `<rect x="${12 * F}" y="${12 * F}" width="${8 * F}" height="${8 * F}" fill="#f7dcae"/>`}
  ${platz.map((r, y) => r.map((a, x) => ziegel(x, y, a, offen)).join('')).join('')}${manna(15, 16)}${manna(17, 16)}
  ${offen ? `<path fill-rule="evenodd" fill="${farbe.staub}" d="M0 0H${G}V${G}H0ZM${m - 8 * F} ${m}a${8 * F} ${8 * F} 0 1 0 ${16 * F} 0a${8 * F} ${8 * F} 0 1 0 ${-16 * F} 0Z"/><circle cx="${m}" cy="${m}" r="${8 * F}" fill="none" stroke="#7a3e1c" stroke-width="4" stroke-dasharray="14 9"/>` : start}
  ${offen ? '' : `<rect x="3" y="3" width="${18.5 * F}" height="${10.8 * F}" rx="8" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="10 8"/>`}</svg>`; };
const html = `<!DOCTYPE html><meta charset="utf-8"><style>@font-face{font-family:L;src:url(data:font/woff;base64,${fs.readFileSync(new URL('../../../design/schriften/lilita-one.woff', import.meta.url)).toString('base64')})}
body{margin:0;background:#3a2314;color:#fff;font:400 22px/1.3 L;width:1500px;padding:28px 32px;box-sizing:border-box}h1{font-size:40px;margin:0 0 4px;font-weight:400}p{margin:0 0 18px;color:#ffe27a}.r{display:flex;gap:28px}.r>div{width:${N * F}px}h2{font-size:26px;font-weight:400;margin:0 0 10px}svg{display:block;border-radius:14px;border:5px solid #1f1109}text{font-family:L}
.l{display:flex;flex-wrap:wrap;gap:10px 30px;margin-top:20px;font-size:20px}.l span{display:flex;align-items:center;gap:9px}.l i{width:22px;height:22px;border-radius:5px;border:2px solid #1f1109}</style>
<h1>Plan: Jericho</h1><p>Alle vier Ecken sind exakt gleich gebaut. Entwurf, noch nicht im Spiel.</p>
<div class="r"><div><h2>1. Bis zur siebten Posaune: Die Stadt ist zu</h2>${karte(false)}</div><div><h2>2. Danach: Die Mauern sind weg, der Sturm kommt</h2>${karte(true)}</div></div>
<div class="l"><span><i style="background:${farbe.mauer}"></i>Fels: hält Schüsse auf</span><span><i style="background:${farbe.busch}"></i>Busch: Versteck</span><span><i style="background:${farbe.stadt}"></i>Stadtmauer: fällt um</span><span><i style="background:#fff6d2;border-radius:50%"></i>Manna: ein Leben</span><span><i style="border:2px dashed #fff"></i>So viel siehst du auf dem Handy</span></div>`;
const require = createRequire('/usr/lib/node_modules/'); let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = createRequire('/')('playwright')); }
const br = await chromium.launch(), s = await br.newPage({ viewport: { width: 1500, height: 900 }, deviceScaleFactor: 2 }); await s.setContent(html); await s.evaluate(() => document.fonts.ready); await s.screenshot({ path: aus, fullPage: true }); await br.close();
