// Technik-Probe Match-Spiel: reine Spiellogik, läuft unverändert im Handy (gegen Bots) und auf dem Server (gegen Freunde).
// Nur + - * / sqrt und Tabellen: Math.sin/cos/atan2/hypot/pow sind je Browser leicht verschieden und deshalb verboten.
export const TICK = 30;
export const FELD = 34;
export const RASTER = 256; // Positionen liegen immer auf einem festen Raster, passen verlustfrei in 16 Bit
const r = (v) => Math.round(v * RASTER) / RASTER;

// 256 Richtungen ohne sin/cos: Halbwinkel über sqrt, dann weiterdrehen
export const RX = new Float64Array(256), RY = new Float64Array(256);
{
  let c = 0, s = 1; // 90 Grad
  for (let i = 0; i < 6; i++) { const h = Math.sqrt((1 + c) / 2); s = s / (2 * h); c = h; }
  let x = 1, y = 0;
  for (let i = 0; i < 256; i++) { RX[i] = Math.round(x * 65536) / 65536; RY[i] = Math.round(y * 65536) / 65536; const nx = x * c - y * s; y = x * s + y * c; x = nx; }
}
export function winkelVon(dx, dy) {
  let best = 0, wert = -Infinity;
  for (let i = 0; i < 256; i++) { const w = dx * RX[i] + dy * RY[i]; if (w > wert) { wert = w; best = i; } }
  return best;
}

export const ARTEN = {
  mose: { hp: 100, dmg: 32, weite: 3.8, breit: 0.9, tempo: 3.2, flug: 8 },
  paulus: { hp: 100, dmg: 38, weite: 5.5, breit: 0.6, tempo: 3.2, flug: 11 },
  isaak: { hp: 100, dmg: 34, weite: 4.8, breit: 1.0, tempo: 3.2, flug: 8, bogen: true },
  jakob: { hp: 110, dmg: 28, weite: 1.9, breit: 1.0, tempo: 3.36, flug: 14 },
};
export const NAMEN = Object.keys(ARTEN);
export const W = { wucht: 0.6, ruhe: 10 * TICK, laden: 2 * TICK, pause: 18, regenNach: 3 * TICK, regen: 0.06 / TICK, mannaAlle: 4 * TICK, mannaStart: 10, sturmAb: 30 * TICK, sturmEnde: 120 * TICK, sturmDmg: 0.12 / TICK, koerper: 0.45 };
export const FELSEN = [[8, 8, 1.3], [26, 8, 1.3], [8, 26, 1.3], [26, 26, 1.3], [17, 11, 1.0], [17, 23, 1.0], [11, 17, 1.0], [23, 17, 1.0]];

function zufall(z) { let a = (z.saat = (z.saat + 0x6D2B79F5) | 0); a = Math.imul(a ^ (a >>> 15), a | 1); a ^= a + Math.imul(a ^ (a >>> 7), a | 61); return ((a ^ (a >>> 14)) >>> 0) / 4294967296; }

export function neu(saat, arten) {
  const z = { t: 0, saat: saat | 0, naechste: 1, p: [], manna: [], g: [], ereignisse: [], ende: false };
  const dreh = Math.floor(zufall(z) * 256), reihe = arten.map((_, i) => i);
  for (let i = reihe.length - 1; i > 0; i--) { const j = Math.floor(zufall(z) * (i + 1)); [reihe[i], reihe[j]] = [reihe[j], reihe[i]]; }
  arten.forEach((art, i) => {
    const w = (dreh + reihe[i] * 32) & 255;
    z.p.push({ art, x: r(17 + RX[w] * 14), y: r(17 + RY[w] * 14), hp: ARTEN[art].hp, manna: 0, schuss: 3, laden: 0, pause: 0, ruhe: 0, ko: 0, platz: 0, seq: 0 });
  });
  for (let i = 0; i < W.mannaStart; i++) mannaWerfen(z, 13);
  return z;
}
export const kraftMax = (p) => ARTEN[p.art].hp * (1 + 0.1 * p.manna);
export function sturmRadius(t) { return t < W.sturmAb ? 24 : 24 * Math.max(0, 1 - (t - W.sturmAb) / (W.sturmEnde - W.sturmAb)); }
const imFels = (x, y, rand) => FELSEN.some(([fx, fy, fr]) => (x - fx) * (x - fx) + (y - fy) * (y - fy) < (fr + rand) * (fr + rand));
function mannaWerfen(z, radius) {
  for (let n = 0; n < 12; n++) { // nie in einen Felsen, nie ausserhalb des Sturms
    const w = Math.floor(zufall(z) * 256), a = Math.sqrt(zufall(z)) * radius, x = r(17 + RX[w] * a), y = r(17 + RY[w] * a);
    if (imFels(x, y, 0.4) || x < 1 || y < 1 || x > FELD - 1 || y > FELD - 1) continue;
    z.manna.push({ id: z.naechste++, x, y }); return;
  }
}

// Bewegung einer Figur: eigene Funktion, weil das Handy damit vorausrechnet. Muss bitgleich mit dem Server sein.
export function bewegen(p, e) {
  if (!e.lauf) return;
  const v = ARTEN[p.art].tempo / TICK * (e.lauf / 7);
  let x = p.x + RX[e.richtung] * v, y = p.y + RY[e.richtung] * v;
  for (const [fx, fy, fr] of FELSEN) {
    const dx = x - fx, dy = y - fy, min = fr + W.koerper, d2 = dx * dx + dy * dy;
    if (d2 < min * min) { const d = Math.sqrt(d2) || 1; x = fx + dx / d * min; y = fy + dy / d * min; }
  }
  p.x = r(Math.min(FELD - 0.5, Math.max(0.5, x))); p.y = r(Math.min(FELD - 0.5, Math.max(0.5, y)));
}

const HILFE = +(globalThis.process?.env?.HILFE ?? 12); // 256stel-Kreis: 12 = knapp 17 Grad
export function zielen(z, i, sonst) {
  const p = z.p[i], a = ARTEN[p.art]; let q = null, nah = (a.weite + 1.2) * (a.weite + 1.2);
  for (const o of z.p) { if (o === p || o.platz) continue; const d = (o.x - p.x) * (o.x - p.x) + (o.y - p.y) * (o.y - p.y); if (d < nah) { nah = d; q = o; } }
  if (!q) return sonst; const t = Math.sqrt(nah) / a.flug * 0.6; return winkelVon(q.x + (q.vx || 0) * t - p.x, q.y + (q.vy || 0) * t - p.y);
}
export const LEER = { lauf: 0, richtung: 0, feuer: 0, ziel: 0 };
export function schritt(z, eingaben) {
  if (z.ende) return;
  z.t++; z.ereignisse = [];
  const lebt = z.p.filter((p) => !p.platz), schaden = new Float64Array(z.p.length), von = new Int8Array(z.p.length).fill(-1);
  z.p.forEach((p, i) => {
    if (p.platz) return;
    const e = eingaben[i] || LEER, a = ARTEN[p.art];
    const vx = p.x, vy = p.y; bewegen(p, e); p.vx = (p.x - vx) * TICK; p.vy = (p.y - vy) * TICK;
    if (p.pause) p.pause--;
    if (p.schuss < 3 && ++p.laden >= W.laden) { p.laden = 0; p.schuss++; }
    p.ruhe++;
    if (e.feuer && p.schuss > 0 && !p.pause && z.t > W.ruhe) {
      p.schuss--; p.pause = W.pause; p.ruhe = 0;
      let ziel = e.ziel; if (e.feuer === 2) ziel = zielen(z, i, ziel); else { const h = zielen(z, i, ziel), d = ((h - ziel + 384) & 255) - 128; if (d >= -HILFE && d <= HILFE) ziel = h; } // Antippen: der Server zielt mit den aktuellen Positionen, Ping egal
      const g = { id: z.naechste++, von: i, art: p.art, x: p.x, y: p.y, w: ziel, weg: 0, seit: z.t, dmg: a.dmg * W.wucht * (1 + 0.1 * p.manna), traf: 0 };
      z.g.push(g); z.ereignisse.push({ art: 'schuss', g });
    }
  });
  // Geschosse: ganze Strecke prüfen (kein Durchspringen). Schaden wird gesammelt und danach auf einmal gebucht,
  // sonst hätte die Figur mit der kleineren Nummer einen Vorteil.
  z.g = z.g.filter((g) => {
    const a = ARTEN[g.art], v = a.flug / TICK, ax = g.x, ay = g.y;
    const s = Math.min(v, a.weite - g.weg); g.weg += v; g.x += RX[g.w] * s; g.y += RY[g.w] * s;
    const fertig = g.weg >= a.weite - 1e-9;
    if (a.bogen && !fertig) return true;
    z.p.forEach((p, i) => {
      if (p.platz || i === g.von || (g.traf & (1 << i))) return;
      const ux = a.bogen ? 0 : g.x - ax, uy = a.bogen ? 0 : g.y - ay, l2 = ux * ux + uy * uy, bx = a.bogen ? g.x : ax, by = a.bogen ? g.y : ay;
      const k = l2 ? Math.min(1, Math.max(0, ((p.x - bx) * ux + (p.y - by) * uy) / l2)) : 0, dx = p.x - (bx + ux * k), dy = p.y - (by + uy * k), min = a.breit + W.koerper;
      if (dx * dx + dy * dy < min * min) { g.traf |= 1 << i; schaden[i] += g.dmg; von[i] = g.von; }
    });
    return !(fertig || (!a.bogen && (imFels(g.x, g.y, 0) || (g.art === 'paulus' && g.traf))));
  });
  const sr = sturmRadius(z.t);
  z.p.forEach((p, i) => {
    if (p.platz) return;
    const dx = p.x - 17, dy = p.y - 17;
    if (dx * dx + dy * dy > sr * sr) { schaden[i] += kraftMax(p) * W.sturmDmg * (1 + z.t / W.sturmEnde * 2); p.ruhe = 0; }
    if (schaden[i]) { p.hp -= schaden[i]; p.ruhe = 0; } else if (p.ruhe > W.regenNach) p.hp = Math.min(kraftMax(p), p.hp + kraftMax(p) * W.regen);
  });
  // Umkippen: gleichzeitig Gefallene werden nach Restkraft, dann K.o., dann Los sortiert, es gibt immer genau einen Sieger
  const tot = lebt.filter((p) => p.hp <= 0);
  if (tot.length) {
    for (const p of tot) { const v = von[z.p.indexOf(p)]; if (v >= 0) z.p[v].ko++; }
    const los = new Map(tot.map((p) => [p, zufall(z)]));
    tot.sort((a, b) => a.hp / kraftMax(a) - b.hp / kraftMax(b) || a.ko - b.ko || los.get(a) - los.get(b));
    let platz = lebt.length;
    for (const p of tot) {
      p.platz = platz--; p.hp = 0; z.ereignisse.push({ art: 'ko', i: z.p.indexOf(p), von: von[z.p.indexOf(p)] });
      for (let n = 0; n < Math.ceil(p.manna / 2); n++) { const w = Math.floor(zufall(z) * 256), a = zufall(z); z.manna.push({ id: z.naechste++, x: r(Math.min(33, Math.max(1, p.x + RX[w] * a))), y: r(Math.min(33, Math.max(1, p.y + RY[w] * a))) }); }
    }
  }
  // Manna: liegt eins zwischen zweien, bekommt es der Nähere, nicht die kleinere Nummer
  if (z.t % W.mannaAlle === 0 && z.t < W.sturmEnde - 15 * TICK) mannaWerfen(z, Math.min(14, sr * 0.8));
  z.manna = z.manna.filter((m) => {
    let best = null, nah = 0.8 * 0.8;
    for (const p of z.p) { if (p.platz) continue; const d = (p.x - m.x) * (p.x - m.x) + (p.y - m.y) * (p.y - m.y); if (d < nah) { nah = d; best = p; } }
    if (!best) return true;
    const vor = kraftMax(best); best.manna = Math.min(20, best.manna + 1); best.hp += kraftMax(best) - vor; return false;
  });
  const uebrig = z.p.filter((p) => !p.platz);
  if (uebrig.length <= 1) { if (uebrig[0]) uebrig[0].platz = 1; z.ende = true; }
}

// Bot: gleiche Eingaben wie ein Mensch, kein Schummeln. koennen 0..1, sicht = was er sehen darf (Bildschirm)
export function bot(z, i, koennen = 0.5, sicht = z) {
  const p = z.p[i]; if (p.platz) return LEER;
  const a = ARTEN[p.art], sr = sturmRadius(z.t + 45), e = { lauf: 7, richtung: 0, feuer: 0, ziel: 0 };
  let gx = 0, gy = 0;
  const zu = (x, y, k) => { const dx = x - p.x, dy = y - p.y, d = Math.sqrt(dx * dx + dy * dy) || 1; gx += dx / d * k; gy += dy / d * k; return d; };
  const mitte = Math.sqrt((p.x - 17) * (p.x - 17) + (p.y - 17) * (p.y - 17));
  if (mitte > sr - 1.5) zu(17, 17, 4);
  let feind = null, fd = Infinity;
  sicht.p.forEach((q, j) => { if (j === i || q.platz) return; const d = Math.sqrt((q.x - p.x) * (q.x - p.x) + (q.y - p.y) * (q.y - p.y)); if (d < fd) { fd = d; feind = q; } });
  const schwach = p.hp < kraftMax(p) * 0.35;
  if (feind && fd < 9) { const will = schwach ? 9 : a.weite * 0.85; zu(feind.x, feind.y, fd > will ? 1 : -1.5); }
  let m = null, md = 9; for (const q of sicht.manna) { const d = Math.sqrt((q.x - p.x) * (q.x - p.x) + (q.y - p.y) * (q.y - p.y)); if (d < md) { md = d; m = q; } }
  if (m && !(schwach && fd < 5)) zu(m.x, m.y, 1.6);
  if (!m && !(feind && fd < 9)) zu(17, 17, 0.6);
  for (const g of sicht.g) { // ausweichen
    if (g.von === i) continue; const dx = p.x - g.x, dy = p.y - g.y, vor = dx * RX[g.w] + dy * RY[g.w], seit = dx * -RY[g.w] + dy * RX[g.w];
    if (vor > 0 && vor < 5 && seit * seit < 2 && ((g.id * 37 + i * 11) % 100) / 100 < koennen) { const s = seit >= 0 ? 1 : -1; gx += -RY[g.w] * s * 3; gy += RX[g.w] * s * 3; }
  }
  e.richtung = winkelVon(gx, gy); if (gx * gx + gy * gy < 0.01) e.lauf = 0;
  if (feind && fd < a.weite + 0.6 && z.t > W.ruhe) {
    const fehl = (((z.t * 7 + i * 13) % 64) / 64 - 0.5) * 2 * (1 - koennen) * 28, t = fd / a.flug * koennen, vx = (feind.vx || 0) * t, vy = (feind.vy || 0) * t;
    e.ziel = (winkelVon(feind.x + vx - p.x, feind.y + vy - p.y) + Math.round(fehl) + 256) & 255; e.feuer = (z.t + i * 5) % Math.round(6 + (1 - koennen) * 40) === 0 ? (globalThis.AUTO ? 2 : 1) : 0;
  }
  return e;
}

// Prüfsumme des ganzen Zustands (für Gleichheits-Tests)
export function summe(z) {
  let h = 2166136261; const b = new DataView(new ArrayBuffer(8));
  const n = (v) => { b.setFloat64(0, v); for (let k = 0; k < 8; k++) { h ^= b.getUint8(k); h = Math.imul(h, 16777619); } };
  n(z.t); n(z.saat); for (const p of z.p) { n(p.x); n(p.y); n(p.hp); n(p.manna); n(p.schuss); n(p.laden); n(p.platz); n(p.ko); } for (const m of z.manna) { n(m.x); n(m.y); } for (const g of z.g) { n(g.x); n(g.y); }
  return (h >>> 0).toString(16);
}
