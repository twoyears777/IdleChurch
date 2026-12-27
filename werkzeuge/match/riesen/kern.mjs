// PROTOTYP „Riesen“ (27.12.2026, kein Go): Kopie von js/logik/match.js mit anderer Manna-Regel, wird nirgends geladen. Siehe LIES-MICH.md
// LOGIK: Match-Spiel in der Wüste (ab 1.26.0). Reine Rechnung ohne Seite, Uhr und Zufall von außen:
// gleiche Saat + gleiche Eingaben = gleiche Runde, auf jedem Handy und später auf dem Server (docs/ARCHITEKTUR.md, Match).
// Deshalb hier nur + − * / und Math.sqrt: Math.sin/cos/atan2/hypot/pow/exp rechnen je Browser leicht verschieden (Test: tests/match.test.mjs).
import { MATCH } from '../../../js/inhalte/match.js';

const RASTER = 256; // Positionen liegen auf einem festen Raster und passen verlustfrei in 16 Bit (Multiplayer)
const r = (v) => Math.round(v * RASTER) / RASTER;

// 256 Richtungen (0 = rechts, 64 = unten) ohne Winkelfunktionen: Halbwinkel über die Wurzel, dann weiterdrehen
export const RX = new Float64Array(256), RY = new Float64Array(256);
{
  let c = 0, s = 1;
  for (let i = 0; i < 6; i++) { const h = Math.sqrt((1 + c) / 2); s = s / (2 * h); c = h; }
  let x = 1, y = 0;
  for (let i = 0; i < 256; i++) { RX[i] = Math.round(x * 65536) / 65536; RY[i] = Math.round(y * 65536) / 65536; const nx = x * c - y * s; y = x * s + y * c; x = nx; }
}
export function richtungVon(dx, dy) {
  let best = 0, wert = -Infinity;
  for (let i = 0; i < 256; i++) { const w = dx * RX[i] + dy * RY[i]; if (w > wert) { wert = w; best = i; } }
  return best;
}

// Zufall der Runde (Mulberry32, steckt im Stand)
function zufall(z) {
  z.saat = (z.saat + 0x6D2B79F5) | 0;
  let a = z.saat;
  a = Math.imul(a ^ (a >>> 15), a | 1); a ^= a + Math.imul(a ^ (a >>> 7), a | 61);
  return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
}

export const LEER = Object.freeze({ lauf: 0, richtung: 0, feuer: 0, ziel: 0, spezial: 0 });
export const gr = (p, w) => w.G.klein + w.G.je * Math.min(p.manna, w.G.deckel);
const tf = (p, w) => Math.max(w.G.lahm, 1.12 - w.G.bremse * p.manna);
export const kraftMax = (p, w = MATCH) => w.figuren[p.art].kraft * (1 + w.manna.plus * p.manna);
const abstand2 = (a, b) => (a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y);
const imKreis = (liste, x, y, rand) => liste.some(([kx, ky, kr]) => (x - kx) * (x - kx) + (y - ky) * (y - ky) < (kr + rand) * (kr + rand));

// Neue Runde. arten = Figur je Platz (Platz 0 = du). w = Werte (nur für die Abstimmung anders)
export function matchNeu(saat, arten, w = MATCH) {
  const z = { w, t: 0, saat: saat | 0, naechste: 1, p: [], manna: [], g: [], bauten: [], hirn: [], ereignisse: [], ende: false, sturm: null };
  const m = w.feld / 2, n = arten.length, dreh = Math.floor(zufall(z) * 256), reihe = arten.map((_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(zufall(z) * (i + 1)); [reihe[i], reihe[j]] = [reihe[j], reihe[i]]; }
  arten.forEach((art, i) => {
    const q = (dreh + Math.round(reihe[i] * 256 / n)) & 255;
    const p = {
      art, x: r(m + RX[q] * w.feld * w.start), y: r(m + RY[q] * w.feld * w.start), kraft: 1, manna: w.G.start, blick: (q + 128) & 255, lauf: 0,
      vx: 0, vy: 0, vorrat: w.angriffe, laden: 0, pause: 0, ruhe: 0, zuletzt: -999, getroffen: -999, spezial: 0, ko: 0, platz: 0,
    };
    laufen(p, LEER, z);
    z.p.push(p);
  });
  const s = Math.floor(zufall(z) * 256), v = Math.sqrt(zufall(z)) * w.sturm.versatz;
  z.sturm = { x: r(m + RX[s] * v), y: r(m + RY[s] * v) };
  for (let i = 0; i < w.manna.start; i++) mannaWerfen(z, m, m, w.feld * 0.36, true);
  return z;
}

export function sturmRadius(z, t = z.t) {
  const { abSek, zuSek, versatz } = z.w.sturm, voll = z.w.feld * 0.71 + versatz, sek = t / z.w.takt;
  return sek < abSek ? voll : voll * Math.max(0, 1 - (sek - abSek) / (zuSek - abSek));
}

function mannaWerfen(z, mx, my, radius, liegt = false) {
  const w = z.w;
  for (let n = 0; n < 12; n++) { // nie in einen Felsen und nie außerhalb der Karte
    const q = Math.floor(zufall(z) * 256), a = Math.sqrt(zufall(z)) * radius, x = r(mx + RX[q] * a), y = r(my + RY[q] * a);
    if (imKreis(w.felsen, x, y, 0.5) || x < 1 || y < 1 || x > w.feld - 1 || y > w.feld - 1) continue;
    z.manna.push({ id: z.naechste++, x, y, ab: liegt ? 0 : z.t + Math.round(w.manna.fallSek * w.takt) }); return;
  }
}

// Bewegung einer Figur (eigene Funktion: im Multiplayer rechnet das Handy damit voraus)
export function laufen(p, e, z) {
  const w = z.w, i = z.p.indexOf(p);
  let x = p.x, y = p.y;
  if (e.lauf) { const v = w.figuren[p.art].tempo * tf(p, w) / w.takt * (e.lauf / 7); x += RX[e.richtung] * v; y += RY[e.richtung] * v; }
  const raus = (kx, ky, kr) => {
    const dx = x - kx, dy = y - ky, min = kr + w.koerper * gr(p, w), d2 = dx * dx + dy * dy;
    if (d2 < min * min) { const d = Math.sqrt(d2); if (d) { x = kx + dx / d * min; y = ky + dy / d * min; } else x = kx + min; }
  };
  for (const [kx, ky, kr] of w.felsen) raus(kx, ky, kr);
  for (const b of z.bauten) if (b.von !== i) raus(b.x, b.y, b.r);
  p.x = r(Math.min(w.feld - 0.5, Math.max(0.5, x))); p.y = r(Math.min(w.feld - 0.5, Math.max(0.5, y)));
}

// Sieht Figur i die Figur j? (Büsche; im Multiplayer schickt der Server Versteckte gar nicht erst mit)
export function sieht(z, i, j) {
  const w = z.w, p = z.p[i], q = z.p[j];
  if (i === j || q.platz || p.platz) return true;
  if (!imKreis(w.buesche, q.x, q.y, -0.25)) return true;
  return z.t - q.zuletzt < w.busch.verraetSek * w.takt || abstand2(p, q) < w.busch.nah * w.busch.nah;
}

// Richtung zum nächsten sichtbaren Gegner, mit etwas Vorhalten. Ist keiner nah genug: sonst
export function zielen(z, i, sonst, weite = z.w.figuren[z.p[i].art].weite + 1.2) {
  const p = z.p[i]; let q = null, nah = weite * weite;
  z.p.forEach((o, j) => { if (j === i || o.platz || !sieht(z, i, j)) return; const d = abstand2(o, p); if (d < nah) { nah = d; q = o; } });
  if (!q) return sonst;
  const t = Math.sqrt(nah) / z.w.figuren[p.art].flug * z.w.vorhalten;
  return richtungVon(q.x + q.vx * t - p.x, q.y + q.vy * t - p.y);
}

function spezialEinsetzen(z, i, ziel) {
  const p = z.p[i], art = z.w.figuren[p.art].spezial, s = z.w.spezial[art], x = p.x + RX[ziel] * s.abstand, y = p.y + RY[ziel] * s.abstand;
  const n = s.saeulen || 1, bis = z.t + Math.round(s.sek * z.w.takt);
  for (let k = 0; k < n; k++) {
    const q = (k - (n - 1) / 2) * (s.luecke || 0);
    z.bauten.push({ id: z.naechste++, art, von: i, x: r(x - RY[ziel] * q), y: r(y + RX[ziel] * q), r: s.radius, seit: z.t, bis, haelt: s.haelt || 0 });
  }
  p.spezial = 0;
  z.ereignisse.push({ art: 'spezial', i, was: art, x, y });
}

// Ein Rechenschritt. eingaben[i] = { lauf 0…7, richtung, feuer 0 | 1 = genau zielen | 2 = antippen, ziel, spezial 0 | 1 = genau | 2 = antippen }
export function matchSchritt(z, eingaben) {
  if (z.ende) return;
  const w = z.w, T = w.takt;
  z.t++; z.ereignisse = [];
  const lebt = z.p.filter((p) => !p.platz), schaden = z.p.map(() => 0), von = z.p.map(() => -1);
  z.bauten = z.bauten.filter((b) => b.bis > z.t);
  // Erst laufen alle, dann schießen alle: sonst zielt, wer später dran ist, auf schon bewegte Gegner (kleiner Vorteil)
  z.p.forEach((p, i) => {
    if (p.platz) return;
    const e = eingaben[i] || LEER, x0 = p.x, y0 = p.y;
    laufen(p, e, z); p.vx = (p.x - x0) * T; p.vy = (p.y - y0) * T; p.lauf = e.lauf;
    if (e.lauf) p.blick = e.richtung;
  });
  z.p.forEach((p, i) => {
    if (p.platz) return;
    const e = eingaben[i] || LEER;
    if (p.pause) p.pause--;
    if (p.vorrat < w.angriffe && ++p.laden >= w.ladenSek * T) { p.laden = 0; p.vorrat++; }
    p.ruhe++;
    if (z.t <= w.ruheSek * T) return;
    if (e.spezial && p.spezial >= w.spezial.treffer) {
      const ziel = e.spezial === 1 ? e.ziel : zielen(z, i, p.blick, 8);
      p.blick = ziel; p.zuletzt = z.t; spezialEinsetzen(z, i, ziel);
    }
    if (e.feuer && p.vorrat > 0 && !p.pause) {
      let ziel = e.ziel;
      if (e.feuer === 2) ziel = zielen(z, i, p.blick);
      else { const h = zielen(z, i, ziel), d = ((h - ziel + 384) & 255) - 128; if (d >= -w.zielhilfe && d <= w.zielhilfe) ziel = h; }
      p.vorrat--; p.pause = Math.round(w.pauseSek * T); p.ruhe = 0; p.zuletzt = z.t; p.blick = ziel;
      z.g.push({ id: z.naechste++, von: i, art: p.art, x: p.x, y: p.y, q: ziel, weg: 0, gr: gr(p, w), seit: z.t, wucht: 1, traf: 0 });
      z.ereignisse.push({ art: 'schuss', i, figur: p.art, x: p.x, y: p.y });
    }
  });
  // Geschosse: ganze Strecke prüfen (kein Durchspringen). Schaden wird gesammelt und danach auf einmal gebucht,
  // sonst hätte die Figur mit der kleineren Nummer einen Vorteil.
  z.g = z.g.filter((g) => {
    const a = w.figuren[g.art], v = a.flug / T, ax = g.x, ay = g.y, weite = a.weite * (0.7 + 0.3 * g.gr), s = Math.min(v, weite - g.weg);
    g.weg += v; g.x += RX[g.q] * s; g.y += RY[g.q] * s;
    const ux = g.x - ax, uy = g.y - ay, l2 = ux * ux + uy * uy;
    const nah2 = (o) => { const k = l2 ? Math.min(1, Math.max(0, ((o.x - ax) * ux + (o.y - ay) * uy) / l2)) : 0, dx = o.x - (ax + ux * k), dy = o.y - (ay + uy * k); return dx * dx + dy * dy; };
    for (const b of z.bauten) {
      if (b.von === g.von || nah2(b) >= (b.r + 0.1) * (b.r + 0.1)) continue;
      if (b.haelt && --b.haelt <= 0) b.bis = z.t;
      z.ereignisse.push({ art: 'abgefangen', x: g.x, y: g.y, was: b.art });
      return false;
    }
    z.p.forEach((p, i) => {
      if (p.platz || i === g.von || (g.traf & (1 << i)) || (g.traf && !a.durch)) return;
      if (nah2(p) < (a.breit * g.gr + w.koerper * gr(p, w)) ** 2) { g.traf |= 1 << i; schaden[i] += g.wucht; von[i] = g.von; z.ereignisse.push({ art: 'treffer', i, von: g.von, wucht: g.wucht, x: p.x, y: p.y }); }
    });
    return !(g.weg >= weite - 1e-9 || imKreis(w.felsen, g.x, g.y, 0) || (!a.durch && g.traf));
  });
  for (const e of z.ereignisse) if (e.art === 'treffer') z.p[e.von].spezial = Math.min(w.spezial.treffer, z.p[e.von].spezial + 1);
  const sr = sturmRadius(z);
  z.p.forEach((p, i) => {
    if (p.platz) return;
    p.imSturm = abstand2(p, z.sturm) > sr * sr;
    let raus = 0; const nackt = p.manna === 0;
    if (nackt && ((schaden[i] && z.t > (p.schutz || 0)) || (p.imSturm && z.t % 22 === 0 && z.t > (p.schutz || 0)))) { p.kraft = 0; return; }
    if (schaden[i]) { raus = Math.min(p.manna, schaden[i] * (w.G.jeTreffer + Math.floor(p.manna * w.G.anteil))); p.getroffen = z.t; }
    if (p.manna > w.G.schwer && z.t % w.G.verfall === 0) raus++;
    p.manna -= raus; for (let k = 0; k < raus; k++) { { const an = von[i] >= 0 && k < raus - (p.manna > w.G.schwer && z.t % w.G.verfall === 0 ? 1 : 0) ? z.p[von[i]] : null, zug = an ? w.G.zug : 0; mannaWerfen(z, p.x + (an ? (an.x - p.x) * zug : 0), p.y + (an ? (an.y - p.y) * zug : 0), an ? w.G.streu : 2.6, true); } const m = z.manna[z.manna.length - 1]; if (m) m.ab = z.t + 14; }
    if (p.imSturm && z.t % 22 === 0 && p.manna) p.manna--;
    if (!nackt && p.manna === 0) p.schutz = z.t + w.G.schutz * T;
    p.kraft = p.manna + 0.5;
  });
  umkippen(z, lebt, von);
  mannaSchritt(z, sr);
  const uebrig = z.p.filter((p) => !p.platz);
  if (uebrig.length <= 1) { if (uebrig[0]) uebrig[0].platz = 1; z.ende = true; z.ereignisse.push({ art: 'ende' }); }
}

// Kippen mehrere gleichzeitig um, zählt die Restkraft, dann K.o., dann das Los. Es gibt immer genau einen Sieger.
function umkippen(z, lebt, von) {
  const w = z.w, raus = lebt.filter((p) => p.kraft <= 0);
  if (!raus.length) return;
  for (const p of raus) { const v = von[z.p.indexOf(p)]; if (v >= 0) z.p[v].ko++; }
  const los = new Map(raus.map((p) => [p, zufall(z)]));
  raus.sort((a, b) => a.kraft / kraftMax(a, w) - b.kraft / kraftMax(b, w) || a.ko - b.ko || los.get(a) - los.get(b));
  let platz = lebt.length;
  for (const p of raus) {
    const i = z.p.indexOf(p);
    p.platz = platz--; p.kraft = 0; p.lauf = 0;
    z.ereignisse.push({ art: 'ko', i, von: von[i], x: p.x, y: p.y });
    for (let n = 0; n < Math.ceil(p.manna * w.manna.verlust); n++) mannaWerfen(z, p.x, p.y, 1.3, true);
  }
}

// Manna: liegt eins zwischen zweien, bekommt es der Nähere (nicht die kleinere Nummer)
function mannaSchritt(z, sr) {
  const w = z.w, T = w.takt;
  if (z.t % Math.round(w.manna.alleSek * T) === 0 && z.t < (w.sturm.zuSek - 12) * T) mannaWerfen(z, z.sturm.x, z.sturm.y, Math.min(w.feld * 0.42, sr * 0.8));
  z.manna = z.manna.filter((m) => {
    if (m.ab > z.t) return true;
    let best = null, nah = 9;
    for (const p of z.p) { if (p.platz) continue; const d = abstand2(p, m), gg = w.manna.greifen * (0.6 + 0.4 * gr(p, w)); if (d < gg * gg && d < nah) { nah = d; best = p; } }
    if (!best) return true;
    best.manna = best.manna + 1;
    z.ereignisse.push({ art: 'manna', i: z.p.indexOf(best), x: m.x, y: m.y });
    return false;
  });
}

// Bot: bekommt dieselben Eingaben wie ein Mensch und sieht nur, was er sehen darf. koennen 0…1.
export function matchBot(z, i, koennen) {
  const w = z.w, p = z.p[i];
  if (p.platz) return LEER;
  const h = z.hirn[i] || (z.hirn[i] = { e: { ...LEER }, bis: 0, seite: 1 });
  if (z.t < h.bis) return { ...h.e, feuer: 0, spezial: 0 };
  h.bis = z.t + 2 + Math.round((1 - koennen) * 9);
  if (zufall(z) < 0.06) h.seite = -h.seite;
  const a = w.figuren[p.art], e = { ...LEER, lauf: 7 };
  let gx = 0, gy = 0;
  const zu = (x, y, k) => { const dx = x - p.x, dy = y - p.y, d = Math.sqrt(dx * dx + dy * dy) || 1; gx += dx / d * k; gy += dy / d * k; return d; };
  const srBald = sturmRadius(z, z.t + 2 * w.takt), vomRand = srBald - Math.sqrt(abstand2(p, z.sturm));
  if (vomRand < 1.6) zu(z.sturm.x, z.sturm.y, vomRand < 0 ? 5 : 2.5);
  let feind = null, fd = Infinity;
  z.p.forEach((q, j) => { if (j === i || q.platz || !sieht(z, i, j)) return; const d = Math.sqrt(abstand2(p, q)); if (d < fd) { fd = d; feind = q; } });
  const ruhig = z.t <= w.ruheSek * w.takt, schwach = p.manna <= w.G.scheu;
  const leer = false;
  if (feind && fd < 8 && !ruhig) {
    const will = schwach || leer ? a.weite + 3 : a.weite * 0.75;
    zu(feind.x, feind.y, fd > will ? 1 : -1.4);
    if (fd < a.weite + 2) { const dx = (feind.x - p.x) / (fd || 1), dy = (feind.y - p.y) / (fd || 1); gx += -dy * h.seite * 0.8; gy += dx * h.seite * 0.8; } // umkreisen
  }
  let m = null, md = 10;
  for (const q of z.manna) { const d = Math.sqrt(abstand2(p, q)); if (d < md && srBald - Math.sqrt(abstand2(q, z.sturm)) > 0) { md = d; m = q; } }
  if (m && !(schwach && fd < 5)) zu(m.x, m.y, ruhig ? 2 : md < 4 ? 2.6 : 1.3);
  if (!m && !(feind && fd < 8)) zu(z.sturm.x, z.sturm.y, 0.6);
  for (const g of z.g) { // ausweichen, je nach Können
    if (g.von === i) continue;
    const dx = p.x - g.x, dy = p.y - g.y, vor = dx * RX[g.q] + dy * RY[g.q], seit = dx * -RY[g.q] + dy * RX[g.q];
    if (vor > 0 && vor < 5 && seit * seit < 2 && ((g.id * 37 + i * 11) % 100) / 100 < koennen) { const s = seit >= 0 ? 1 : -1; gx += -RY[g.q] * s * 3; gy += RX[g.q] * s * 3; }
  }
  const laenge = Math.sqrt(gx * gx + gy * gy);
  if (laenge < 0.05) e.lauf = 0;
  else for (const [kx, ky, kr] of [...w.felsen, ...z.bauten.filter((b) => b.von !== i).map((b) => [b.x, b.y, b.r])]) { // um Hindernisse herum statt dagegen
    const dx = kx - p.x, dy = ky - p.y, vor = (dx * gx + dy * gy) / laenge, seit = (dx * -gy + dy * gx) / laenge;
    if (vor > 0 && vor < kr + 1.6 && seit * seit < (kr + 0.6) * (kr + 0.6)) { const s = seit > 0 ? -1 : 1, tx = -gy / laenge * s, ty = gx / laenge * s; gx += tx * laenge * 1.3; gy += ty * laenge * 1.3; break; }
  }
  e.richtung = richtungVon(gx, gy);
  if (feind && fd < a.weite + 0.4 && !ruhig && zufall(z) < 0.6) {
    const t = fd / a.flug * koennen, fehler = (zufall(z) - 0.5) * 2 * (1 - koennen) * 34;
    e.ziel = (richtungVon(feind.x + feind.vx * t - p.x, feind.y + feind.vy * t - p.y) + Math.round(fehler) + 256) & 255;
    e.feuer = 1;
  }
  h.e = e;
  return e;
}

// Können je Bot in dieser Runde: um den gemerkten Wert gestreut, damit nicht alle gleich spielen (aus der Saat, Platz 0 bist du)
export function matchBotKoennen(z, koennen) {
  const b = z.w.bots;
  return z.p.map((_, i) => (i ? Math.min(b.schwer, Math.max(0.05, koennen + (zufall(z) - 0.5) * 2 * b.streuung)) : 0));
}

// Können der Bots für die nächste Runde: Sieg = schwerer, Letzter = leichter
export function botKoennenNach(koennen, platz, w = MATCH) {
  const b = w.bots, k = (Number.isFinite(koennen) ? koennen : b.start) + (b.jePlatz[platz - 1] || 0);
  return Math.round(Math.min(b.schwer, Math.max(b.leicht, k)) * 1000) / 1000;
}

// Figuren der Runde: du + Bots, jede Figur kommt möglichst gleich oft vor
export function matchBesetzung(eigene, w = MATCH) {
  const alle = Object.keys(w.figuren), start = Math.max(0, alle.indexOf(eigene));
  return Array.from({ length: w.figurenAnzahl }, (_, i) => alle[(start + i) % alle.length]);
}

// Prüfsumme des ganzen Stands (für Gleichheits-Tests)
export function matchSumme(z) {
  let h = 2166136261; const b = new DataView(new ArrayBuffer(8));
  const n = (v) => { b.setFloat64(0, v); for (let k = 0; k < 8; k++) { h ^= b.getUint8(k); h = Math.imul(h, 16777619); } };
  n(z.t); n(z.saat);
  for (const p of z.p) { n(p.x); n(p.y); n(p.kraft); n(p.manna); n(p.vorrat); n(p.laden); n(p.platz); n(p.ko); n(p.spezial); }
  for (const m of z.manna) { n(m.x); n(m.y); } for (const g of z.g) { n(g.x); n(g.y); } for (const c of z.bauten) { n(c.x); n(c.bis); }
  return (h >>> 0).toString(16);
}
