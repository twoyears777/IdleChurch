// LOGIK: Match-Spiel in der Wüste (ab 1.26.0). Reine Rechnung ohne Seite, Uhr und Zufall von außen:
// gleiche Saat + gleiche Eingaben = gleiche Runde, auf jedem Handy und später auf dem Server (docs/ARCHITEKTUR.md, Match).
// Deshalb hier nur + − * / und Math.sqrt: Math.sin/cos/atan2/hypot/pow/exp rechnen je Browser leicht verschieden (Test: tests/match.test.mjs).
import { MATCH } from '../inhalte/match.js';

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
// Manna ist Größe, Kraft und Leben in einem („Riesen“, Go Lukas 27.12.2026)
export const groesse = (p, w = MATCH) => w.groesse.klein + w.groesse.je * Math.min(p.manna, w.groesse.deckel);
export const reichweite = (p, w = MATCH, gr = groesse(p, w)) => w.figuren[p.art].weite * (1 - w.groesse.weite + w.groesse.weite * gr);
const tempo = (p, w) => w.figuren[p.art].tempo * Math.max(w.groesse.lahm, w.groesse.schnell - w.groesse.bremse * p.manna);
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
      art, x: r(m + RX[q] * w.feld * w.start), y: r(m + RY[q] * w.feld * w.start), manna: w.manna.start, meist: w.manna.start, blick: (q + 128) & 255, lauf: 0,
      vx: 0, vy: 0, vorrat: w.angriffe, laden: 0, pause: 0, zuletzt: -999, schutz: 0, faul: 0, sturm: 0, imSturm: false, spezial: 0, ko: 0, platz: 0,
    };
    laufen(p, LEER, z);
    z.p.push(p);
  });
  const s = Math.floor(zufall(z) * 256), v = Math.sqrt(zufall(z)) * w.sturm.versatz;
  z.sturm = { x: r(m + RX[s] * v), y: r(m + RY[s] * v) };
  for (let i = 0; i < w.manna.boden; i++) mannaWerfen(z, m, m, w.feld * 0.36, 0);
  return z;
}

// Der Sturm zieht sich zu, bleibt beim Kampfplatz stehen und macht erst ganz spät dicht (damit keine Runde ewig dauert)
export function sturmRadius(z, t = z.t) {
  const { abSek, zuSek, versatz, platz, dichtAb, dichtSek } = z.w.sturm, voll = z.w.feld * 0.71 + versatz, sek = t / z.w.takt;
  if (sek < abSek) return voll;
  if (sek < zuSek) return platz + (voll - platz) * (1 - (sek - abSek) / (zuSek - abSek));
  return sek < dichtAb ? platz : platz * Math.max(0, 1 - (sek - dichtAb) / dichtSek);
}

// Finale: Sind nur noch zwei übrig, kommt kein Manna mehr nach und jeder Treffer zählt endgültig
export const finale = (z) => z.p.filter((p) => !p.platz).length <= 2;

// ab = ab diesem Schritt kann man es nehmen. aus = Figur, aus der es herausplatzt (sonst fällt es vom Himmel bzw. liegt schon da)
function mannaWerfen(z, mx, my, radius, ab, aus = null) {
  const w = z.w;
  for (let n = 0; n < 12; n++) { // nie in einen Felsen und nie außerhalb der Karte
    const q = Math.floor(zufall(z) * 256), a = Math.sqrt(zufall(z)) * radius, x = r(mx + RX[q] * a), y = r(my + RY[q] * a);
    if (imKreis(w.felsen, x, y, 0.5) || x < 1 || y < 1 || x > w.feld - 1 || y > w.feld - 1) continue;
    z.manna.push({ id: z.naechste++, x, y, ab, ox: aus ? aus.x : null, oy: aus ? aus.y : null }); return;
  }
}

// Bewegung einer Figur (eigene Funktion: im Multiplayer rechnet das Handy damit voraus)
export function laufen(p, e, z) {
  const w = z.w, i = z.p.indexOf(p), halb = w.koerper * groesse(p, w), rand = Math.max(0.5, halb);
  let x = p.x, y = p.y;
  if (e.lauf) { const v = tempo(p, w) / w.takt * (e.lauf / 7); x += RX[e.richtung] * v; y += RY[e.richtung] * v; }
  const raus = (kx, ky, kr) => {
    const dx = x - kx, dy = y - ky, min = kr + halb, d2 = dx * dx + dy * dy;
    if (d2 < min * min) { const d = Math.sqrt(d2); if (d) { x = kx + dx / d * min; y = ky + dy / d * min; } else x = kx + min; }
  };
  for (const b of z.bauten) if (b.von !== i) raus(b.x, b.y, b.r);
  for (const [kx, ky, kr] of w.felsen) raus(kx, ky, kr); // zuletzt: ein Bau darf niemanden in einen Felsen drücken
  p.x = r(Math.min(w.feld - rand, Math.max(rand, x))); p.y = r(Math.min(w.feld - rand, Math.max(rand, y)));
}

// Sieht Figur i die Figur j? (Büsche; im Multiplayer schickt der Server Versteckte gar nicht erst mit)
export function sieht(z, i, j) {
  const w = z.w, p = z.p[i], q = z.p[j];
  if (i === j || q.platz || p.platz) return true;
  if (groesse(q, w) > w.busch.passt || !imKreis(w.buesche, q.x, q.y, -0.25)) return true; // ein Riese passt in keinen Busch
  return z.t - q.zuletzt < w.busch.verraetSek * w.takt || abstand2(p, q) < w.busch.nah * w.busch.nah;
}

// Nächster sichtbarer Gegner in Reichweite: Auf den geht ein Antippen. → Nummer oder -1
export function zielGegner(z, i, weite = reichweite(z.p[i], z.w) + 1.2) {
  let wer = -1, nah = weite * weite;
  z.p.forEach((o, j) => { if (j === i || o.platz || !sieht(z, i, j)) return; const d = abstand2(o, z.p[i]); if (d < nah) { nah = d; wer = j; } });
  return wer;
}
// Richtung zu diesem Gegner, mit etwas Vorhalten. Ist keiner nah genug: sonst
export function zielen(z, i, sonst, wer = zielGegner(z, i)) {
  if (wer < 0) return sonst;
  const p = z.p[i], q = z.p[wer], t = Math.sqrt(abstand2(p, q)) / z.w.figuren[p.art].flug * z.w.vorhalten;
  return richtungVon(q.x + q.vx * t - p.x, q.y + q.vy * t - p.y);
}
// Wohin ein Angriff wirklich fliegt (feuer 2 = antippen, 1 = genau zielen mit etwas Zielhilfe). Auch die Anzeige rechnet damit, damit man genau das sieht.
// → { ziel = Richtung, wer = Gegner, auf den er gelenkt ist, oder -1 }
export function schussZiel(z, i, feuer, ziel) {
  const wer = zielGegner(z, i), h = zielen(z, i, feuer === 2 ? z.p[i].blick : ziel, wer), d = ((h - ziel + 384) & 255) - 128;
  return feuer === 2 || (d >= -z.w.zielhilfe && d <= z.w.zielhilfe) ? { ziel: h, wer } : { ziel, wer: -1 };
}
// Reicht der Angriff von Figur i bis zu Figur j?
export function trifftBis(z, i, j) {
  const w = z.w, p = z.p[i], weit = reichweite(p, w) + w.figuren[p.art].breit * groesse(p, w) + w.koerper * groesse(z.p[j], w);
  return abstand2(p, z.p[j]) < weit * weit;
}

// Wohin die Spezialfähigkeit kommt: so weit weg wie möglich, aber nie in einen Felsen oder von der Karte (sonst wäre sie verpufft)
export function spezialOrte(z, i, ziel) {
  const w = z.w, p = z.p[i], s = w.spezial[w.figuren[p.art].spezial], n = s.saeulen || 1, orte = [];
  const frei = (x, y, rand) => x > 0.4 && y > 0.4 && x < w.feld - 0.4 && y < w.feld - 0.4 && !imKreis(w.felsen, x, y, rand);
  let weit = s.abstand + w.koerper * Math.max(0, groesse(p, w) - 1);
  while (weit > 0 && !frei(p.x + RX[ziel] * weit, p.y + RY[ziel] * weit, 0.3)) weit -= 0.25;
  weit = Math.max(0, weit);
  for (let k = 0; k < n; k++) {
    const q = (k - (n - 1) / 2) * (s.luecke || 0), x = p.x + RX[ziel] * weit - RY[ziel] * q, y = p.y + RY[ziel] * weit + RX[ziel] * q;
    if (n === 1 || frei(x, y, -0.3)) orte.push([r(x), r(y)]);
  }
  return orte;
}
function spezialEinsetzen(z, i, ziel) {
  const p = z.p[i], art = z.w.figuren[p.art].spezial, s = z.w.spezial[art], bis = z.t + Math.round(s.sek * z.w.takt), orte = spezialOrte(z, i, ziel);
  for (const [x, y] of orte) z.bauten.push({ id: z.naechste++, art, von: i, x, y, r: s.radius, seit: z.t, bis, haelt: s.haelt || 0 });
  p.spezial = 0;
  const [x, y] = orte[Math.floor(orte.length / 2)] || [p.x, p.y];
  z.ereignisse.push({ art: 'spezial', i, was: art, x, y, ziel });
}

// Ein Rechenschritt. eingaben[i] = { lauf 0…7, richtung, feuer 0 | 1 = genau zielen | 2 = antippen, ziel, spezial 0 | 1 = genau | 2 = antippen }
export function matchSchritt(z, eingaben) {
  if (z.ende) return;
  const w = z.w, T = w.takt;
  z.t++; z.ereignisse = [];
  const lebt = z.p.filter((p) => !p.platz), treffer = [], von = z.p.map(() => -1), zuZweit = finale(z);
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
    if (z.t <= w.ruheSek * T) return;
    if (e.spezial && p.spezial >= w.spezial.treffer) {
      const ziel = e.spezial === 1 ? e.ziel : zielen(z, i, p.blick, zielGegner(z, i, 8));
      if (!p.lauf) p.blick = ziel;
      p.zuletzt = z.t; spezialEinsetzen(z, i, ziel);
    }
    if (e.feuer && p.vorrat > 0 && !p.pause) {
      const { ziel } = schussZiel(z, i, e.feuer, e.ziel);
      p.vorrat--; p.pause = Math.round(w.pauseSek * T); p.zuletzt = z.t; if (!p.lauf) p.blick = ziel; // im Laufen bleibt blick die Laufrichtung, den Oberkörper dreht die Ansicht
      z.g.push({ id: z.naechste++, von: i, art: p.art, x: p.x, y: p.y, q: ziel, weg: 0, weite: reichweite(p, w), gross: groesse(p, w), seit: z.t, traf: 0 });
      z.ereignisse.push({ art: 'schuss', i, figur: p.art, x: p.x, y: p.y, ziel });
    }
  });
  // Geschosse: ganze Strecke prüfen (kein Durchspringen). Treffer werden gesammelt und danach auf einmal gebucht,
  // sonst hätte die Figur mit der kleineren Nummer einen Vorteil.
  z.g = z.g.filter((g) => {
    const a = w.figuren[g.art], v = a.flug / T, ax = g.x, ay = g.y, s = Math.min(v, g.weite - g.weg);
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
      const min = a.breit * g.gross + w.koerper * groesse(p, w);
      if (nah2(p) < min * min) { g.traf |= 1 << i; treffer.push([i, g.von]); }
    });
    return !(g.weg >= g.weite - 1e-9 || imKreis(w.felsen, g.x, g.y, 0) || (!a.durch && g.traf));
  });
  const raus = new Set(), sr = sturmRadius(z);
  for (const [i, wer] of treffer) {
    const p = z.p[i], an = z.p[wer];
    if (z.t < p.schutz) { z.ereignisse.push({ art: 'geschuetzt', i, von: wer, x: p.x, y: p.y }); continue; }
    an.spezial = Math.min(w.spezial.treffer, an.spezial + 1); von[i] = wer;
    const weg = Math.min(p.manna, w.manna.jeTreffer + Math.floor(p.manna * w.manna.anteil));
    const fliegt = zuZweit ? 0 : Math.floor(weg * w.manna.bleibt); // der Rest zerfällt: Treffer machen wirklich kleiner
    z.ereignisse.push({ art: 'treffer', i, von: wer, weg, fliegt, x: p.x, y: p.y });
    if (!p.manna) { raus.add(p); continue; }
    verlieren(z, p, weg);
    for (let k = 0; k < fliegt; k++) mannaWerfen(z, p.x + (an.x - p.x) * w.manna.zug, p.y + (an.y - p.y) * w.manna.zug, w.manna.streu, z.t + Math.round(w.manna.fliegtSek * T), p);
  }
  z.p.forEach((p, i) => {
    if (p.platz || raus.has(p)) return;
    p.imSturm = abstand2(p, z.sturm) > sr * sr;
    if (p.imSturm && ++p.sturm >= w.sturm.jeSek * T) {
      p.sturm = 0;
      if (p.manna) { verlieren(z, p, 1); z.ereignisse.push({ art: 'weht', i, x: p.x, y: p.y }); } else if (z.t >= p.schutz) { raus.add(p); von[i] = -1; }
    }
    if (p.manna <= w.manna.faulAb) p.faul = 0;
    else if (++p.faul >= w.manna.faulSek * T) { p.faul = 0; verlieren(z, p, 1); if (!zuZweit) mannaWerfen(z, p.x, p.y, w.manna.faulStreu, z.t + Math.round(w.manna.fliegtSek * T), p); z.ereignisse.push({ art: 'faul', i, x: p.x, y: p.y }); }
  });
  erledigen(z, lebt, raus, von);
  mannaSchritt(z, sr);
  const uebrig = z.p.filter((p) => !p.platz);
  if (uebrig.length <= 1) { if (uebrig[0]) uebrig[0].platz = 1; z.ende = true; z.ereignisse.push({ art: 'ende' }); }
}

// Manna verlieren. Ist das letzte weg, ist man kurz unverwundbar: Niemand fliegt mit einem einzigen Treffer aus der Runde.
function verlieren(z, p, n) {
  p.manna -= n;
  if (!p.manna) p.schutz = z.t + Math.round(z.w.manna.schutzSek * z.w.takt);
}

// Fliegen mehrere gleichzeitig raus, zählen die K.o., dann das Los. Es gibt immer genau einen Sieger.
function erledigen(z, lebt, menge, von) {
  const raus = lebt.filter((p) => menge.has(p));
  if (!raus.length) return;
  for (const p of raus) { const v = von[z.p.indexOf(p)]; if (v >= 0) z.p[v].ko++; }
  const los = new Map(raus.map((p) => [p, zufall(z)]));
  raus.sort((a, b) => a.ko - b.ko || los.get(a) - los.get(b));
  let platz = lebt.length;
  for (const p of raus) {
    const i = z.p.indexOf(p);
    p.platz = platz--; p.lauf = 0; p.imSturm = false;
    z.ereignisse.push({ art: 'ko', i, von: von[i], x: p.x, y: p.y });
    // Beute: Besiegen macht groß. Am Rand fällt sie nach innen, sonst läge sie im Sturm.
    const dx = p.x - z.sturm.x, dy = p.y - z.sturm.y, d = Math.sqrt(dx * dx + dy * dy), drin = Math.min(1, Math.max(0, sturmRadius(z) - z.w.manna.beuteStreu) / (d || 1));
    if (lebt.length - raus.length > 1) for (let k = 0; k < z.w.manna.beute; k++) mannaWerfen(z, z.sturm.x + dx * drin, z.sturm.y + dy * drin, z.w.manna.beuteStreu, z.t + Math.round(z.w.manna.fliegtSek * z.w.takt), p);
  }
}

// Manna: liegt eins zwischen zweien, bekommt es der Nähere (nicht die kleinere Nummer)
function mannaSchritt(z, sr) {
  const w = z.w, T = w.takt;
  if (z.t % Math.round(w.manna.alleSek * T) === 0 && z.t < w.manna.regenBis * T && !finale(z)) mannaWerfen(z, z.sturm.x, z.sturm.y, Math.min(w.feld * 0.42, sr * 0.8), z.t + Math.round(w.manna.fallSek * T));
  z.manna = z.manna.filter((m) => {
    if (m.ab > z.t) return true;
    let best = null, nah = Infinity;
    for (const p of z.p) { if (p.platz) continue; const d = abstand2(p, m), arm = w.manna.greifen * (0.6 + 0.4 * groesse(p, w)); if (d < arm * arm && d < nah) { nah = d; best = p; } }
    if (!best) { // im Sturm bleibt nichts liegen
      const rand = sr + w.manna.verwehtAb;
      if (abstand2(m, z.sturm) <= rand * rand) return true;
      z.ereignisse.push({ art: 'verweht', x: m.x, y: m.y });
      return false;
    }
    best.manna++; best.meist = Math.max(best.meist, best.manna);
    z.ereignisse.push({ art: 'manna', i: z.p.indexOf(best), x: m.x, y: m.y });
    return false;
  });
}

// Bot: bekommt dieselben Eingaben wie ein Mensch und sieht nur, was er sehen darf. koennen 0…1.
export function matchBot(z, i, koennen) {
  const w = z.w, p = z.p[i];
  if (p.platz) return LEER;
  const h = z.hirn[i] || (z.hirn[i] = { e: { ...LEER }, bis: 0, seite: 1, x: p.x, y: p.y, seit: 0, umweg: 0, streifen: 0, zx: 0, zy: 0 });
  if (z.t < h.bis) return { ...h.e, feuer: 0, spezial: 0 };
  h.bis = z.t + Math.round((w.bots.denkenSek + w.bots.traegeSek * (1 - koennen)) * w.takt);
  if (zufall(z) < 0.06) h.seite = -h.seite;
  const a = w.figuren[p.art], weite = reichweite(p, w), halb = w.koerper * groesse(p, w), e = { ...LEER, lauf: 7 };
  let gx = 0, gy = 0;
  const zu = (x, y, k) => { const dx = x - p.x, dy = y - p.y, d = Math.sqrt(dx * dx + dy * dy) || 1; gx += dx / d * k; gy += dy / d * k; return d; };
  const srBald = sturmRadius(z, z.t + 2 * w.takt), vomRand = srBald - Math.sqrt(abstand2(p, z.sturm));
  if (vomRand < 1.6) zu(z.sturm.x, z.sturm.y, vomRand < 0 ? 5 : 2.5);
  let feind = null, fd = Infinity;
  z.p.forEach((q, j) => { if (j === i || q.platz || !sieht(z, i, j)) return; const d = Math.sqrt(abstand2(p, q)); if (d < fd) { fd = d; feind = q; } });
  const ruhig = z.t <= w.ruheSek * w.takt, zuZweit = finale(z), schwach = p.manna <= w.bots.scheu && !zuZweit && z.t < w.manna.regenBis * w.takt; // kommt kein Manna mehr nach, kneift keiner
  if (feind && (fd < 8 || zuZweit) && !ruhig) {
    const will = schwach ? weite + 3 : weite * 0.75; // wer fast nichts mehr hat, geht auf Abstand und sammelt
    zu(feind.x, feind.y, fd > will ? 1 : -1.4);
    if (fd < weite + 2) { const dx = (feind.x - p.x) / (fd || 1), dy = (feind.y - p.y) / (fd || 1); gx += -dy * h.seite * 0.8; gy += dx * h.seite * 0.8; } // umkreisen
  }
  let m = null, md = 10;
  for (const q of z.manna) { const d = Math.sqrt(abstand2(p, q)); if (d < md && srBald - Math.sqrt(abstand2(q, z.sturm)) > 0) { md = d; m = q; } }
  if (m && !(schwach && fd < 5)) zu(m.x, m.y, ruhig ? 2 : md < 4 ? 2.6 : 1.3);
  if (!m && !(feind && (fd < 8 || zuZweit) && !ruhig)) { // nichts zu tun: umherstreifen statt herumstehen
    if (z.t > h.streifen || (h.zx - p.x) * (h.zx - p.x) + (h.zy - p.y) * (h.zy - p.y) < 1) {
      const q = Math.floor(zufall(z) * 256), weit = Math.sqrt(zufall(z)) * Math.max(0, Math.min(w.feld * 0.35, srBald - 2));
      h.zx = Math.min(w.feld - 2, Math.max(2, z.sturm.x + RX[q] * weit)); h.zy = Math.min(w.feld - 2, Math.max(2, z.sturm.y + RY[q] * weit)); h.streifen = z.t + 4 * w.takt;
    }
    zu(h.zx, h.zy, 0.6);
  }
  for (const g of z.g) { // ausweichen, je nach Können
    if (g.von === i) continue;
    const dx = p.x - g.x, dy = p.y - g.y, vor = dx * RX[g.q] + dy * RY[g.q], seit = dx * -RY[g.q] + dy * RX[g.q];
    if (vor > 0 && vor < 5 && seit * seit < 2 && ((g.id * 37 + i * 11) % 100) / 100 < koennen) { const s = seit >= 0 ? 1 : -1; gx += -RY[g.q] * s * 3; gy += RX[g.q] * s * 3; }
  }
  // nicht gegen den Kartenrand laufen, sondern daran entlang
  const rand = halb + 0.7;
  if ((p.x < rand && gx < 0) || (p.x > w.feld - rand && gx > 0)) { gx = 0; gy += gy < 0 ? -0.5 : 0.5; }
  if ((p.y < rand && gy < 0) || (p.y > w.feld - rand && gy > 0)) { gy = 0; gx += gx < 0 || (gx === 0 && p.x > w.feld / 2) ? -0.5 : 0.5; }
  // hängt fest (halbe Sekunde kaum vom Fleck): kurz zur Seite ausweichen, beim nächsten Mal zur anderen
  if (abstand2(p, h) > 0.25 || !h.e.lauf) { h.x = p.x; h.y = p.y; h.seit = z.t; } else if (z.t - h.seit > 0.5 * w.takt) { h.umweg = z.t + Math.round(0.8 * w.takt); h.seite = -h.seite; h.x = p.x; h.y = p.y; h.seit = z.t; }
  const laenge = Math.sqrt(gx * gx + gy * gy);
  if (laenge < 0.05) e.lauf = 0;
  else if (z.t < h.umweg) [gx, gy] = [-gy * h.seite, gx * h.seite];
  else for (const [kx, ky, kr] of [...w.felsen, ...z.bauten.filter((b) => b.von !== i).map((b) => [b.x, b.y, b.r])]) { // um Hindernisse herum statt dagegen
    const dx = kx - p.x, dy = ky - p.y, vor = (dx * gx + dy * gy) / laenge, seit = (dx * -gy + dy * gx) / laenge;
    if (vor > 0 && vor < kr + halb + 1.1 && seit * seit < (kr + halb + 0.1) * (kr + halb + 0.1)) { const s = seit > 0 ? -1 : 1, tx = -gy / laenge * s, ty = gx / laenge * s; gx += tx * laenge * 1.3; gy += ty * laenge * 1.3; break; }
  }
  e.richtung = richtungVon(gx, gy);
  if (feind && fd < weite + 0.4 && !ruhig && zufall(z) < w.bots.feuer) {
    const t = fd / a.flug * koennen, fehler = (zufall(z) - 0.5) * 2 * (1 - koennen) * w.bots.daneben;
    e.ziel = (richtungVon(feind.x + feind.vx * t - p.x, feind.y + feind.vy * t - p.y) + Math.round(fehler) + 256) & 255;
    e.feuer = 1;
    if (p.spezial >= w.spezial.treffer && zufall(z) < 0.3) { e.spezial = 1; }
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
  for (const p of z.p) { n(p.x); n(p.y); n(p.manna); n(p.meist); n(p.schutz); n(p.sturm); n(p.faul); n(p.vorrat); n(p.laden); n(p.platz); n(p.ko); n(p.spezial); }
  for (const m of z.manna) { n(m.x); n(m.y); } for (const g of z.g) { n(g.x); n(g.y); } for (const c of z.bauten) { n(c.x); n(c.bis); }
  return (h >>> 0).toString(16);
}
