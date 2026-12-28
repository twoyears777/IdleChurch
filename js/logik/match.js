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

export const LEER = Object.freeze({ lauf: 0, richtung: 0, feuer: 0, ziel: 0, weit: 0, spezial: 0 });
// Eingaben von außen gelten nur in ihren Grenzen: Eine kaputte oder gemogelte Eingabe (Multiplayer) macht niemanden schneller und keine Zahl kaputt
const klemme = (v, bis) => Math.min(bis, Math.max(0, v | 0));
const sauber = (e) => (e ? { lauf: klemme(e.lauf, 7), richtung: e.richtung & 255, feuer: klemme(e.feuer, 2), ziel: e.ziel & 255, weit: klemme(e.weit, 15), spezial: klemme(e.spezial, 2) } : LEER);
const abstand2 = (a, b) => (a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y);

// ---------- Karte: Raster aus Feldern (js/inhalte/match.js, karte) ----------
const FELS = 1, STADT = 2, WEIT = 65535;
const karten = new WeakMap();
export function raster(w) {
  let k = karten.get(w.karte);
  if (!k) {
    const n = w.karte.length;
    k = { n, hart: new Uint8Array(n * n), busch: new Uint8Array(n * n), start: [], buesche: [], wege: [new Map(), new Map()] };
    w.karte.forEach((zeile, y) => { for (let x = 0; x < n; x++) {
      const a = zeile[x], i = y * n + x;
      if (a === '#') k.hart[i] = FELS; else if (a === 'S') k.hart[i] = STADT; else if (a === 'B') { k.busch[i] = 1; k.buesche.push([x + 0.5, y + 0.5]); } else if (a === 'P') k.start.push([x + 0.5, y + 0.5]);
    } });
    karten.set(w.karte, k);
  }
  return k;
}
// Die Posaunen zählen herunter, bei der letzten fällt die Stadtmauer. Beides hängt nur an der Zeit.
export const posaunen = (z) => Math.min(z.w.posaunen.anzahl, Math.floor(z.t / (z.w.posaunen.alleSek * z.w.takt)));
export const stadtOffen = (z) => posaunen(z) >= z.w.posaunen.anzahl;
const haerte = (z) => (stadtOffen(z) ? FELS : STADT); // was bis zu diesem Wert reicht, steht im Weg
const wand = (k, h, a, b) => { if (a < 0 || b < 0 || a >= k.n || b >= k.n) return true; const v = k.hart[b * k.n + a]; return v > 0 && v <= h; };
const wandBei = (k, h, x, y) => wand(k, h, Math.floor(x), Math.floor(y));
export const imBusch = (z, x, y) => { const k = raster(z.w), a = Math.floor(x), b = Math.floor(y); return a >= 0 && b >= 0 && a < k.n && b < k.n && k.busch[b * k.n + a] === 1; };
// Ragt ein Kreis in eine Wand?
export function stoesst(z, x, y, rad) {
  const k = raster(z.w), h = haerte(z);
  for (let b = Math.floor(y - rad); b <= Math.floor(y + rad); b++) for (let a = Math.floor(x - rad); a <= Math.floor(x + rad); a++) {
    if (!wand(k, h, a, b)) continue;
    const dx = x - Math.min(a + 1, Math.max(a, x)), dy = y - Math.min(b + 1, Math.max(b, y));
    if (dx * dx + dy * dy < rad * rad) return true;
  }
  return false;
}
// Kommt ein Schuss von a nach b, ohne an einer Wand hängenzubleiben?
export function freieBahn(z, ax, ay, bx, by) {
  const k = raster(z.w), h = haerte(z), dx = bx - ax, dy = by - ay, n = Math.ceil(Math.sqrt(dx * dx + dy * dy) * 5);
  for (let i = 1; i <= n; i++) if (wandBei(k, h, ax + dx * i / n, ay + dy * i / n)) return false;
  return true;
}
// Kommt eine Figur geradeaus von a nach b?
function laufFrei(z, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, n = Math.ceil(Math.sqrt(dx * dx + dy * dy) * 4), rad = z.w.koerper - 0.04;
  for (let i = 1; i <= n; i++) if (stoesst(z, ax + dx * i / n, ay + dy * i / n, rad)) return false;
  return true;
}
// Aus der Wand heraus: erst die vier geraden Nachbarn, dann die Ecken, so gleitet man glatt an einer langen Mauer entlang
function anWand(k, h, x, y, halb) {
  const a = Math.floor(x), b = Math.floor(y);
  const gerade = () => {
    if (x < a + halb && wand(k, h, a - 1, b)) x = a + halb; if (x > a + 1 - halb && wand(k, h, a + 1, b)) x = a + 1 - halb;
    if (y < b + halb && wand(k, h, a, b - 1)) y = b + halb; if (y > b + 1 - halb && wand(k, h, a, b + 1)) y = b + 1 - halb;
  };
  gerade();
  for (const sx of [0, 1]) for (const sy of [0, 1]) {
    if (!wand(k, h, a + 2 * sx - 1, b + 2 * sy - 1)) continue;
    const dx = x - (a + sx), dy = y - (b + sy), d2 = dx * dx + dy * dy;
    if (d2 > 0 && d2 < halb * halb) { const d = Math.sqrt(d2); x = a + sx + dx / d * halb; y = b + sy + dy / d * halb; }
  }
  gerade();
  return [x, y];
}

// Neue Runde. arten = Figur je Platz (Platz 0 = du). w = Werte (nur für die Abstimmung anders)
export function matchNeu(saat, arten, w = MATCH) {
  const z = { w, t: 0, saat: saat | 0, naechste: 1, p: [], manna: [], g: [], bauten: [], hirn: [], ereignisse: [], ende: false, sturm: null };
  const { start } = raster(w), reihe = start.map((_, i) => i); // Wer welche Ecke bekommt, entscheidet das Los. Die Ecken sind gleich gebaut.
  for (let i = reihe.length - 1; i > 0; i--) { const j = Math.floor(zufall(z) * (i + 1)); [reihe[i], reihe[j]] = [reihe[j], reihe[i]]; }
  z.sturm = { x: w.feld / 2, y: w.feld / 2 }; // immer die Mitte der Karte: Alle wissen, wohin es geht
  arten.forEach((art, i) => {
    const [x, y] = start[reihe[i]];
    z.p.push({
      art, x, y, leben: w.leben, blick: richtungVon(z.sturm.x - x, z.sturm.y - y), lauf: 0,
      vx: 0, vy: 0, vorrat: w.angriffe, laden: 0, pause: 0, zuletzt: -999, schutz: 0, sturm: 0, imSturm: false, spezial: 0, ko: 0, treffer: 0, platz: 0,
      haft: 0, haftVon: -1, sprung: 0, sprungQ: 0, kraft: false, // haft = festgehalten bis zu diesem Schritt, haftVon = von wem, sprung = so viele Schritte springt er noch, kraft = steht am Brunnen
    });
  });
  for (const [x, y] of w.manna.stadt) z.manna.push({ id: z.naechste++, x, y, ab: 0, ox: null, oy: null });
  return z;
}

// Der Sturm zieht sich zu, bleibt beim Kampfplatz stehen und macht erst ganz spät dicht (damit keine Runde ewig dauert)
export function sturmRadius(z, t = z.t) {
  const { abSek, zuSek, platz, dichtAb, dichtSek } = z.w.sturm, voll = z.w.feld * 0.79, sek = t / z.w.takt;
  if (sek < abSek) return voll;
  if (sek < zuSek) return platz + (voll - platz) * (1 - (sek - abSek) / (zuSek - abSek));
  return sek < dichtAb ? platz : platz * Math.max(0, 1 - (sek - dichtAb) / dichtSek);
}

// Finale: Sind nur noch zwei übrig, fällt kein Manna mehr vom Himmel (sonst nähme es kein Ende)
export const finale = (z) => z.p.filter((p) => !p.platz).length <= 2;

// Beute fliegt aus einer Figur heraus, landet bei (mx, my) und nie in oder hinter einer Wand. ab = ab diesem Schritt kann man sie nehmen.
function beuteWerfen(z, mx, my, aus) {
  const w = z.w.manna, ab = z.t + Math.round(w.fliegtSek * z.w.takt);
  let ort = [aus.x, aus.y];
  for (let n = 0; n < 12; n++) {
    const q = Math.floor(zufall(z) * 256), a = Math.sqrt(zufall(z)) * w.streu, x = r(mx + RX[q] * a), y = r(my + RY[q] * a);
    if (!stoesst(z, x, y, 0.45) && freieBahn(z, mx, my, x, y)) { ort = [x, y]; break; }
  }
  z.manna.push({ id: z.naechste++, x: ort[0], y: ort[1], ab, ox: aus.x, oy: aus.y });
}

// Bewegung einer Figur (eigene Funktion: im Multiplayer rechnet das Handy damit voraus)
export function laufen(p, e, z, i = z.p.indexOf(p)) {
  const w = z.w, halb = w.koerper, k = raster(w), h = haerte(z);
  let x = p.x, y = p.y;
  if (p.haft > z.t) { /* Jakob hält ihn fest */ } else if (p.sprung) { const v = w.spezial.griff.tempo / w.takt; x += RX[p.sprungQ] * v; y += RY[p.sprungQ] * v; } else if (e.lauf) { const v = w.figuren[p.art].tempo / w.takt * (e.lauf / 7); x += RX[e.richtung] * v; y += RY[e.richtung] * v; }
  const sx = x, sy = y;
  for (const b of z.bauten) {
    if (b.von === i && !w.spezial[b.art].flach) continue; // durch das eigene Zelt und die eigene Wasserwand kommt man, in den Brunnen fällt keiner
    const dx = x - b.x, dy = y - b.y, min = b.r + halb, d2 = dx * dx + dy * dy;
    if (d2 < min * min) { const d = Math.sqrt(d2); if (d) { x = b.x + dx / d * min; y = b.y + dy / d * min; } else x = b.x + min; }
  }
  const mx = x - sx, my = y - sy, m2 = mx * mx + my * my; // steht ein Bau plötzlich auf jemandem, schiebt er ihn zügig hinaus, statt ihn zu versetzen
  if (m2 > w.schub * w.schub) { const m = Math.sqrt(m2); x = sx + mx / m * w.schub; y = sy + my / m * w.schub; }
  // In kleinen Stücken zum Ziel: So schiebt auch ein Bau niemanden durch eine Mauer
  const dx = x - p.x, dy = y - p.y, n = Math.max(1, Math.ceil(Math.sqrt(dx * dx + dy * dy) * 4));
  let ox = p.x, oy = p.y;
  for (let j = 0; j < n; j++) [ox, oy] = anWand(k, h, ox + dx / n, oy + dy / n, halb);
  p.x = r(ox); p.y = r(oy);
}

// Wo steht Figur i nach dem nächsten Schritt, wenn sie so weiterläuft? Ändert nichts am Stand. Die Anzeige zeigt dich damit ohne Verzögerung
export function voraus(z, i, e) { const p = { ...z.p[i] }; laufen(p, e, z, i); return p; }

// Sieht Figur i die Figur j? (Büsche; im Multiplayer schickt der Server Versteckte gar nicht erst mit)
export function sieht(z, i, j) {
  const w = z.w, p = z.p[i], q = z.p[j];
  if (z.fern) return i === j || !q.verdeckt; // Multiplayer, auf dem Handy: Das hat der Server schon entschieden (js/logik/matchgast.js)
  if (i === j || q.platz || p.platz) return true;
  if (!imBusch(z, q.x, q.y)) return true;
  return z.t - q.zuletzt < w.busch.verraetSek * w.takt || abstand2(p, q) < w.busch.nah * w.busch.nah;
}

// Steckt Figur i im Busch? 0 = nein, 1 = ja, keiner sieht sie, 2 = ja, aber jemand sieht sie gerade (für das Auge über dir)
export function versteckt(z, i) {
  if (z.fern) return z.auge; // sagt der Server, das Handy kennt Versteckte nicht
  const p = z.p[i]; if (p.platz || !imBusch(z, p.x, p.y)) return 0;
  return z.p.some((q, j) => j !== i && !q.platz && sieht(z, j, i)) ? 2 : 1;
}

// Nächster sichtbarer Gegner in Reichweite, vor dem keine Wand steht: Auf den geht ein Antippen. → Nummer oder -1. bogen = wirft über Wände, passt(j) = zählt nur, wer auch das erfüllt
export function zielGegner(z, i, weite = z.w.figuren[z.p[i].art].weite + 1.2, bogen = z.w.figuren[z.p[i].art].bogen, passt = null) {
  let wer = -1, nah = weite * weite; const p = z.p[i];
  z.p.forEach((o, j) => { if (j === i || o.platz || !sieht(z, i, j)) return; const d = abstand2(o, p); if (d < nah && (!passt || passt(j)) && (bogen || freieBahn(z, p.x, p.y, o.x, o.y))) { nah = d; wer = j; } });
  return wer;
}
// Weg zu diesem Gegner, mit etwas Vorhalten für seine Laufrichtung
function vorhalt(z, i, wer, flug = z.w.figuren[z.p[i].art].flug) {
  const p = z.p[i], q = z.p[wer], t = Math.sqrt(abstand2(p, q)) / flug * z.w.vorhalten;
  return [q.x + q.vx * t - p.x, q.y + q.vy * t - p.y];
}
// Richtung zu ihm. Ist keiner nah genug: sonst
export const zielen = (z, i, sonst, wer = zielGegner(z, i), flug = undefined) => (wer < 0 ? sonst : richtungVon(...vorhalt(z, i, wer, flug)));
// Wohin ein Angriff wirklich fliegt (feuer 2 = antippen, 1 = genau zielen mit etwas Zielhilfe). Auch die Anzeige rechnet damit, damit man genau das sieht.
// weit = 1…15: So weit wirft, wer im Bogen wirft, beim genauen Zielen (0 = ganz weit)
// → { ziel = Richtung, wer = Gegner, auf den er gelenkt ist, oder -1, weite = so weit fliegt er höchstens }
export function schussZiel(z, i, feuer, ziel, weit = 0) {
  const w = z.w, p = z.p[i], a = w.figuren[p.art], tippen = feuer === 2, soll = a.bogen ? Math.max(a.mindestens, a.weite * (feuer === 1 && weit ? weit / 15 : 1)) : a.weite;
  const passt = (j) => { // genau zielen: der Nächste, auf den man auch wirklich zielt. Sonst nähme einer im Rücken die Zielhilfe weg
    const [x, y] = vorhalt(z, i, j), d = ((richtungVon(x, y) - ziel + 384) & 255) - 128, fern = Math.min(a.weite, Math.sqrt(x * x + y * y)) - soll;
    return d >= -w.zielhilfe && d <= w.zielhilfe && (!a.bogen || fern * fern <= a.hilfeWeit * a.hilfeWeit);
  };
  const wer = zielGegner(z, i, undefined, undefined, tippen ? null : passt); if (wer < 0) return { ziel: tippen ? p.blick : ziel, wer, weite: soll };
  const [x, y] = vorhalt(z, i, wer); return { ziel: richtungVon(x, y), wer, weite: a.bogen ? Math.min(a.weite, Math.sqrt(x * x + y * y)) : a.weite };
}
// So weit fliegt ein Angriff von Figur i in diese Richtung, bis er zu Ende ist oder an einer Wand hängenbleibt (für den Zielstreifen)
export function schussWeite(z, i, ziel) {
  const k = raster(z.w), h = haerte(z), p = z.p[i], ganz = z.w.figuren[p.art].weite; if (z.w.figuren[p.art].bogen) return ganz;
  for (let l = 0.1; l < ganz; l += 0.1) if (wandBei(k, h, p.x + RX[ziel] * l, p.y + RY[ziel] * l)) return l;
  return ganz;
}
// Reicht der Angriff von Figur i bis zu Figur j?
export function trifftBis(z, i, j) {
  const w = z.w, p = z.p[i], weit = w.figuren[p.art].weite + w.figuren[p.art].breit + w.koerper;
  return abstand2(p, z.p[j]) < weit * weit;
}

// Wohin die Spezialfähigkeit kommt: so weit weg wie möglich, aber nie in eine Wand, dahinter oder von der Karte (sonst wäre sie verpufft)
export function spezialOrte(z, i, ziel) {
  const w = z.w, p = z.p[i], s = w.spezial[w.figuren[p.art].spezial], n = s.saeulen || 1, orte = [];
  let weit = 0;
  while (weit < s.abstand) { const d = Math.min(s.abstand, weit + 0.25); if (stoesst(z, p.x + RX[ziel] * d, p.y + RY[ziel] * d, 0.3)) break; weit = d; }
  const mx = p.x + RX[ziel] * weit, my = p.y + RY[ziel] * weit;
  for (let k = 0; k < n; k++) {
    const q = (k - (n - 1) / 2) * (s.luecke || 0), x = mx - RY[ziel] * q, y = my + RX[ziel] * q;
    if (n === 1 || !q || (freieBahn(z, mx, my, x, y) && !stoesst(z, x, y, 0.1))) orte.push([r(x), r(y)]);
  }
  return orte;
}
function spezialEinsetzen(z, i, ziel) {
  const p = z.p[i], art = z.w.figuren[p.art].spezial, s = z.w.spezial[art], bis = z.t + Math.round(s.sek * z.w.takt), orte = spezialOrte(z, i, ziel);
  if (art === 'griff') { p.sprung = Math.ceil(s.abstand / s.tempo * z.w.takt); p.sprungQ = ziel; } else for (const [x, y] of orte) z.bauten.push({ id: z.naechste++, art, von: i, x, y, r: s.radius, seit: z.t, bis, haelt: s.haelt || 0 });
  p.spezial = 0;
  const [x, y] = orte[Math.floor(orte.length / 2)] || [p.x, p.y];
  z.ereignisse.push({ art: 'spezial', i, was: art, x, y, ziel });
}

// Jakob springt: Den Ersten, den er erreicht, hält er fest, bis er ihn trifft, höchstens haltSek. Wer gerade blinkt (Schutz), rutscht ihm durch.
function greifen(z) {
  const w = z.w, s = w.spezial.griff, nah = 2 * w.koerper + s.packt;
  z.p.forEach((p, i) => {
    if (p.platz || !p.sprung) return;
    let wen = -1, best = nah * nah;
    z.p.forEach((q, j) => { if (j === i || q.platz || z.t < q.schutz) return; const d = abstand2(p, q); if (d < best) { best = d; wen = j; } });
    if (wen >= 0) { const q = z.p[wen]; q.haft = z.t + Math.round(s.haltSek * w.takt); q.haftVon = i; q.vx = q.vy = q.lauf = 0; p.sprung = 0; z.ereignisse.push({ art: 'griff', i: wen, von: i, x: q.x, y: q.y }); } else springtWeiter(z, p);
  });
}
const springtWeiter = (z, p) => { const v = z.w.spezial.griff.tempo; p.sprung = p.vx * p.vx + p.vy * p.vy < v * v / 4 ? 0 : p.sprung - 1; }; // an einer Wand ist Schluss
// Steht Figur p an einem Brunnen? Dort laden ihre Schüsse schneller, egal wem er gehört
const amBrunnen = (z, p) => z.bauten.some((b) => b.art === 'brunnen' && abstand2(b, p) < z.w.spezial.brunnen.kreis * z.w.spezial.brunnen.kreis);

// Ein Schritt laufen, für eine Figur
function gehen(z, i, e) {
  const p = z.p[i], T = z.w.takt, x0 = p.x, y0 = p.y;
  laufen(p, e, z, i); p.vx = (p.x - x0) * T; p.vy = (p.y - y0) * T; p.lauf = p.haft > z.t ? 0 : p.sprung ? 7 : e.lauf;
  if (p.lauf) p.blick = p.sprung ? p.sprungQ : e.richtung;
}
// Ein Schritt nachladen, schießen und Spezialfähigkeit, für eine Figur
function handeln(z, i, e) {
  const w = z.w, T = w.takt, p = z.p[i];
  if (p.pause) p.pause--;
  p.kraft = amBrunnen(z, p);
  if (p.vorrat < w.angriffe && (p.laden += p.kraft ? w.spezial.brunnen.laden : 1) >= w.ladenSek * T) { p.laden = 0; p.vorrat++; }
  const griff = w.figuren[p.art].spezial === 'griff';
  if (e.spezial && p.spezial >= w.spezial.treffer && !(griff && p.haft > z.t)) { // festgehalten kann Jakob nicht springen: Der Sprung bleibt ihm
    const ziel = e.spezial === 1 ? e.ziel : w.figuren[p.art].spezial === 'brunnen' ? p.blick : zielen(z, i, p.blick, zielGegner(z, i, griff ? w.spezial.griff.abstand + 1.5 : 8), griff ? w.spezial.griff.tempo : undefined);
    if (!p.lauf) p.blick = ziel;
    p.zuletzt = z.t; spezialEinsetzen(z, i, ziel);
  }
  if (e.feuer && p.vorrat > 0 && !p.pause) {
    const { ziel, weite } = schussZiel(z, i, e.feuer, e.ziel, e.weit);
    p.vorrat--; p.pause = Math.round(w.pauseSek * T); p.zuletzt = z.t; if (!p.lauf) p.blick = ziel; // im Laufen bleibt blick die Laufrichtung, den Oberkörper dreht die Ansicht
    z.g.push({ id: z.naechste++, von: i, art: p.art, x: p.x, y: p.y, q: ziel, weg: 0, weite, zx: p.x + RX[ziel] * weite, zy: p.y + RY[ziel] * weite, seit: z.t, traf: 0 });
    z.ereignisse.push({ art: 'schuss', i, g: z.naechste - 1, figur: p.art, x: p.x, y: p.y, ziel });
  }
}
// Multiplayer: Nur eine Figur einen Schritt weiter, ohne die anderen. Damit rechnet das Handy die eigene Figur voraus, mit genau denselben Regeln wie der Server
export function alleinSchritt(z, i, e) {
  const p = z.p[i]; if (p.platz) return;
  e = sauber(e); gehen(z, i, e); if (p.sprung) springtWeiter(z, p); handeln(z, i, e);
}
// Steht an dieser Stelle eine Wand? (für Geschosse, die das Handy im Multiplayer selbst weiterfliegen lässt)
export const wandAn = (z, x, y) => wandBei(raster(z.w), haerte(z), x, y);

// Ein Rechenschritt. eingaben[i] = { lauf 0…7, richtung, feuer 0 | 1 = genau zielen | 2 = antippen, ziel, weit 0…15, spezial 0 | 1 = genau | 2 = antippen }
export function matchSchritt(z, eingaben) {
  if (z.ende) return;
  const w = z.w, T = w.takt; eingaben = z.p.map((_, i) => sauber(eingaben[i]));
  z.t++; z.ereignisse = [];
  const je = w.posaunen.alleSek * T, k = raster(w), h = haerte(z);
  if (z.t % je === 0 && z.t <= w.posaunen.anzahl * je) z.ereignisse.push({ art: 'posaune', n: z.t / je });
  const lebt = z.p.filter((p) => !p.platz), treffer = [], von = z.p.map(() => -1);
  z.bauten = z.bauten.filter((b) => b.bis > z.t);
  // Erst laufen alle, dann schießen alle: sonst zielt, wer später dran ist, auf schon bewegte Gegner (kleiner Vorteil)
  z.p.forEach((p, i) => { if (!p.platz) gehen(z, i, eingaben[i]); });
  greifen(z);
  z.p.forEach((p, i) => { if (!p.platz) handeln(z, i, eingaben[i]); });
  // Geschosse: ganze Strecke prüfen (kein Durchspringen). Treffer werden gesammelt und danach auf einmal gebucht,
  // sonst hätte die Figur mit der kleineren Nummer einen Vorteil.
  z.g = z.g.filter((g) => {
    const a = w.figuren[g.art], v = a.flug / T, ax = g.x, ay = g.y;
    if (a.bogen) return bogenFlug(z, g, a, v, treffer);
    let s = Math.min(v, g.weite - g.weg), prallt = false;
    for (let j = 1; j <= 3 && !prallt; j++) if (wandBei(k, h, ax + RX[g.q] * s * j / 3, ay + RY[g.q] * s * j / 3)) { prallt = true; s = s * (j - 1) / 3; } // bis an die Wand, nie hindurch
    g.weg += v; g.x += RX[g.q] * s; g.y += RY[g.q] * s;
    const ux = g.x - ax, uy = g.y - ay, l2 = ux * ux + uy * uy;
    const nah2 = (o) => { const k = l2 ? Math.min(1, Math.max(0, ((o.x - ax) * ux + (o.y - ay) * uy) / l2)) : 0, dx = o.x - (ax + ux * k), dy = o.y - (ay + uy * k); return dx * dx + dy * dy; };
    for (const b of z.bauten) {
      if (b.von === g.von || w.spezial[b.art].flach || nah2(b) >= (b.r + 0.1) * (b.r + 0.1)) continue;
      if (b.haelt && --b.haelt <= 0) b.bis = z.t;
      z.ereignisse.push({ art: 'abgefangen', x: g.x, y: g.y, was: b.art });
      return false;
    }
    const min = a.breit + w.koerper, dran = [], sx = ax - RX[g.q] * (g.weg - v), sy = ay - RY[g.q] * (g.weg - v); // hier stand der Schütze
    const hinten = (p) => (p.x - sx) * RX[g.q] + (p.y - sy) * RY[g.q] < 0 && (p.x - sx) * (p.x - sx) + (p.y - sy) * (p.y - sy) > w.koerper * w.koerper; // in seinem Rücken trifft er keinen, außer sie stehen ineinander
    z.p.forEach((p, i) => { if (!p.platz && i !== g.von && !(g.traf & (1 << i)) && nah2(p) < min * min && !hinten(p)) dran.push([i, (p.x - ax) * (p.x - ax) + (p.y - ay) * (p.y - ay)]); });
    if (!a.durch && dran.length > 1) dran.sort((p, q) => p[1] - q[1] || p[0] - q[0]); // trifft er nur einen, dann den vorderen und nicht die kleinere Nummer
    for (const [i] of a.durch ? dran : dran.slice(0, 1)) { g.traf |= 1 << i; treffer.push([i, g.von, a.schaden, g.id]); }
    if (prallt) z.ereignisse.push({ art: 'prallt', x: g.x, y: g.y, figur: g.art });
    return !(prallt || g.weg >= g.weite - 1e-9 || (!a.durch && g.traf));
  });
  const raus = new Set(), sr = sturmRadius(z);
  for (const [i, wer, schaden, g] of treffer) {
    const p = z.p[i], an = z.p[wer];
    if (z.t < p.schutz) { z.ereignisse.push({ art: 'geschuetzt', i, von: wer, g, x: p.x, y: p.y }); continue; }
    const vorher = p.leben, fest = p.haft > z.t; lebenWeg(z, p, raus, schaden);
    if (!fest || p.haftVon !== wer) an.spezial = Math.min(w.spezial.treffer, an.spezial + schaden); // jedes genommene Leben lädt die Spezialfähigkeit. Nur wen man selbst festhält, der zählt nicht, sonst käme Jakob an einem Stück durch die ganze Runde
    an.treffer++; von[i] = wer;
    z.ereignisse.push({ art: 'treffer', i, von: wer, g, leben: p.leben, weg: vorher - p.leben, x: p.x, y: p.y });
  }
  z.p.forEach((p, i) => {
    if (p.platz || raus.has(p)) return;
    p.imSturm = sr <= 0 || abstand2(p, z.sturm) > sr * sr;
    const voll = w.sturm.jeSek * T; // ist die Zeit um, wartet er noch, bis der Schutz nach einem Treffer vorbei ist (ab 1.29.0, Go Lukas 28.12.2026): nie zwei Leben auf einmal
    if (!p.imSturm) { if (p.sturm) p.sturm--; } else if ((p.sturm = Math.min(voll, p.sturm + 1)) >= voll && z.t >= p.schutz) { p.sturm = 0; lebenWeg(z, p, raus); z.ereignisse.push({ art: 'weht', i, leben: p.leben, x: p.x, y: p.y }); }
  });
  erledigen(z, lebt, raus, von);
  mannaSchritt(z, sr);
  const uebrig = z.p.filter((p) => !p.platz);
  if (uebrig.length <= 1) { if (uebrig[0]) uebrig[0].platz = 1; z.ende = true; z.ereignisse.push({ art: 'ende' }); }
}

// Es leben nur noch Bots, und die Menschen wollen weiter (ab 1.29.0, Wunsch Lukas 28.12.2026): Schluss ohne Kampf, gereiht nach Leben, K.o. und Treffern
export function matchAbschliessen(z) {
  const lebt = z.p.map((p, i) => [p, i]).filter(([p]) => !p.platz).sort(([a, i], [b, j]) => b.leben - a.leben || b.ko - a.ko || b.treffer - a.treffer || i - j);
  lebt.forEach(([p], k) => { p.platz = k + 1; }); z.ende = true;
}

// Isaaks Krug: fliegt im Bogen über alles hinweg und trifft erst, wo er landet, dort aber jeden im Kreis (Halbmesser breit). Nur ein Zelt hält ihn auf.
function bogenFlug(z, g, a, v, treffer) {
  g.weg += v; g.x += RX[g.q] * v; g.y += RY[g.q] * v;
  if (g.weg < g.weite) return true;
  const ort = { x: g.zx, y: g.zy }, zelt = z.bauten.find((b) => b.haelt && b.von !== g.von && abstand2(b, ort) < (b.r + 0.1) * (b.r + 0.1));
  if (zelt) { if (--zelt.haelt <= 0) zelt.bis = z.t; z.ereignisse.push({ art: 'abgefangen', ...ort, was: zelt.art }); return false; }
  const min = a.breit + z.w.koerper;
  z.p.forEach((p, i) => { if (!p.platz && i !== g.von && abstand2(p, ort) < min * min) treffer.push([i, g.von, a.schaden, g.id]); });
  z.ereignisse.push({ art: 'landet', ...ort });
  return false;
}

// Leben weg. Danach ist man einen Augenblick geschützt und wieder frei: Zwei Treffer im selben Moment zählen nur einmal.
function lebenWeg(z, p, raus, wieViele = 1) {
  p.leben = Math.max(0, p.leben - wieViele); p.haft = 0; p.schutz = z.t + Math.round(z.w.schutzSek * z.w.takt);
  if (p.leben <= 0) raus.add(p);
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
    p.platz = platz--; p.lauf = p.sprung = 0; p.imSturm = p.kraft = false; for (const q of z.p) if (q.haft > z.t && q.haftVon === i) q.haft = 0; // wer ihn festhielt, ist weg: wieder frei
    z.ereignisse.push({ art: 'ko', i, von: von[i], x: p.x, y: p.y });
    // Beute: Wer jemanden erledigt, kann sich ein Leben holen. Am Rand fällt sie nach innen, sonst läge sie im Sturm.
    const dx = p.x - z.sturm.x, dy = p.y - z.sturm.y, d = Math.sqrt(dx * dx + dy * dy); let drin = Math.min(1, Math.max(0, sturmRadius(z) - z.w.manna.streu) / (d || 1));
    while (drin > 0 && stoesst(z, z.sturm.x + dx * drin, z.sturm.y + dy * drin, 0.45)) drin -= 0.25 / (d || 1); // liegt dort Fels: noch weiter nach innen
    if (lebt.length - raus.length > 1) for (let k = 0; k < z.w.manna.beute; k++) beuteWerfen(z, z.sturm.x + dx * drin, z.sturm.y + dy * drin, p);
  }
}

// Manna gibt ein Leben zurück. Liegt eins zwischen zweien, bekommt es der Nähere (nicht die kleinere Nummer). Wer alle Leben hat, lässt es liegen.
function mannaSchritt(z, sr) {
  const w = z.w, T = w.takt;
  if (z.t % Math.round(w.manna.alleSek * T) === 0 && z.t < w.manna.regenBis * T && stadtOffen(z) && !finale(z) && !z.manna.some((m) => abstand2(m, z.sturm) < 4)) {
    z.manna.push({ id: z.naechste++, x: z.sturm.x, y: z.sturm.y, ab: z.t + Math.round(w.manna.fallSek * T), ox: null, oy: null });
  }
  z.manna = z.manna.filter((m) => {
    if (m.ab > z.t) return true;
    let best = null, nah = Infinity;
    for (const p of z.p) { if (p.platz) continue; const d = abstand2(p, m), arm = w.manna.greifen; if (p.leben < w.leben && d < arm * arm && d < nah) { nah = d; best = p; } }
    if (!best) { // im Sturm bleibt nichts liegen
      const rand = sr + w.manna.verwehtAb;
      if (abstand2(m, z.sturm) <= rand * rand) return true;
      z.ereignisse.push({ art: 'verweht', x: m.x, y: m.y });
      return false;
    }
    best.leben++;
    z.ereignisse.push({ art: 'manna', i: z.p.indexOf(best), id: m.id, x: m.x, y: m.y });
    return false;
  });
}

// ---------- Bots: Wege ----------
// Wie weit ist es von jedem Feld bis zum Feld (zx, zy)? Einmal gerechnet und gemerkt, getrennt für Stadt zu und Stadt offen. 5 = gerade, 7 = schräg
function wegfeld(z, zx, zy) {
  const k = raster(z.w), h = haerte(z), merk = k.wege[h === FELS ? 1 : 0], ziel = zy * k.n + zx;
  let f = merk.get(ziel);
  if (f) return f;
  f = new Uint16Array(k.n * k.n).fill(WEIT); merk.set(ziel, f);
  if (wand(k, h, zx, zy)) return f;
  f[ziel] = 0; const reihe = [ziel];
  for (let i = 0; i < reihe.length; i++) {
    const c = reihe[i], a = c % k.n, b = (c - a) / k.n;
    nachbarn(k, h, a, b, (na, nb, kostet) => { const m = nb * k.n + na, l = f[c] + kostet; if (l < f[m]) { f[m] = l; reihe.push(m); } });
  }
  return f;
}
function nachbarn(k, h, a, b, tun) {
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    if ((!dx && !dy) || wand(k, h, a + dx, b + dy) || (dx && dy && (wand(k, h, a + dx, b) || wand(k, h, a, b + dy)))) continue; // nicht schräg durch eine Ecke
    tun(a + dx, b + dy, dx && dy ? 7 : 5);
  }
}
const feldBei = (z, x, y) => { const n = z.w.feld - 1; return [Math.min(n, Math.max(0, Math.floor(x))), Math.min(n, Math.max(0, Math.floor(y)))]; };
export function erreichbar(z, p, x, y) { const [a, b] = feldBei(z, x, y), [c, d] = feldBei(z, p.x, p.y); return wegfeld(z, a, b)[d * z.w.feld + c] < WEIT; }
// Wohin als Nächstes, um zu (x, y) zu kommen? Geradeaus, wenn nichts im Weg ist, sonst zum weitesten Feld des Wegs, das man geradeaus erreicht
// Sind zwei Wege gleich lang, geht es zur Mitte hin und sonst immer in derselben Drehrichtung (seite) um sie herum: So ist es für jede Ecke gleich, statt dass alle nach oben laufen
export function wegNach(z, p, x, y, seite = 1) {
  if (laufFrei(z, p.x, p.y, x, y)) return [x, y];
  const k = raster(z.w), h = haerte(z), m = z.w.feld / 2 - 0.5, fern = (c, d) => (c - m) * (c - m) + (d - m) * (d - m);
  const [zx, zy] = feldBei(z, x > p.x ? x - 0.001 : x, y > p.y ? y - 0.001 : y), f = wegfeld(z, zx, zy); // genau auf einer Feldkante (Kartenmitte): das Feld auf meiner Seite
  let [a, b] = feldBei(z, p.x, p.y), best = null;
  if (f[b * k.n + a] === WEIT) return [x, y];
  for (let s = 0; s < 8 && f[b * k.n + a]; s++) {
    let na = a, nb = b; const rund = (c, d) => ((a - m) * (d - b) - (b - m) * (c - a)) * seite;
    nachbarn(k, h, a, b, (c, d) => {
      const neu = f[d * k.n + c], alt = f[nb * k.n + na]; if (neu > alt || (neu === alt && na === a && nb === b)) return;
      const mehr = neu < alt ? -1 : fern(c, d) - fern(na, nb); if (mehr < 0 || (!mehr && rund(c, d) > rund(na, nb))) { na = c; nb = d; }
    });
    a = na; b = nb;
    if (!best || laufFrei(z, p.x, p.y, a + 0.5, b + 0.5)) best = [a + 0.5, b + 0.5]; else break;
  }
  return best || [x, y];
}
// Nächster Platz, an dem eine Wand zwischen mir und dem Gegner steht, oder null
function deckung(z, p, feind, rund) {
  const [cx, cy] = feldBei(z, p.x, p.y); let best = null, wert = Infinity;
  for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
    const o = { x: cx + dx + 0.5, y: cy + dy + 0.5 }, weit = Math.sqrt(dx * dx + dy * dy), fern = Math.sqrt(abstand2(o, feind)), w = weit - fern * 0.25 + abstand2(o, z.sturm) * 0.0001 + ((p.x - z.sturm.x) * dy - (p.y - z.sturm.y) * dx) * 0.00001;
    if (w >= wert || fern < 2.5 || abstand2(o, z.sturm) > rund * rund || stoesst(z, o.x, o.y, 0.3) || freieBahn(z, o.x, o.y, feind.x, feind.y) || !laufFrei(z, p.x, p.y, o.x, o.y)) continue;
    best = o; wert = w;
  }
  return best;
}

// Bot: bekommt dieselben Eingaben wie ein Mensch und sieht nur, was er sehen darf. koennen 0…1.
export function matchBot(z, i, koennen) {
  const w = z.w, p = z.p[i];
  if (p.platz) return LEER;
  const h = z.hirn[i] || (z.hirn[i] = { e: { ...LEER }, bis: 0, seite: zufall(z) < 0.5 ? 1 : -1, x: p.x, y: p.y, seit: 0, umweg: 0, mut: 0, deckt: 0, streifen: 0, zx: p.x, zy: p.y });
  if (z.t < h.bis) return { ...h.e, feuer: 0, spezial: 0 };
  h.bis = z.t + Math.round((w.bots.denkenSek + w.bots.traegeSek * (1 - koennen)) * w.takt);
  if (zufall(z) < 0.06) h.seite = -h.seite;
  const a = w.figuren[p.art], weite = a.weite, halb = w.koerper, e = { ...LEER, lauf: 7 };
  let gx = 0, gy = 0;
  const ziehen = (x, y, k) => { const dx = x - p.x, dy = y - p.y, d = Math.sqrt(dx * dx + dy * dy) || 1; gx += dx / d * k; gy += dy / d * k; }, zu = (x, y, k) => ziehen(...wegNach(z, p, x, y, h.seite), k); // zu = um Mauern herum
  const srBald = sturmRadius(z, z.t + 2 * w.takt), vomRand = srBald - Math.sqrt(abstand2(p, z.sturm));
  if (vomRand < 1.6) zu(z.sturm.x, z.sturm.y, vomRand < 0 ? 5 : 2.5);
  let feind = null, fd = Infinity, bahn = false, nah = Infinity;
  z.p.forEach((q, j) => { // wer hinter einer Wand steht, zählt als weiter weg
    if (j === i || q.platz || !sieht(z, i, j)) return;
    const d = Math.sqrt(abstand2(p, q)); if (d > nah) return;
    const frei = d < 12 && ((a.bogen && d < weite + 1) || freieBahn(z, p.x, p.y, q.x, q.y)), wert = d + (frei ? 0 : 3); if (wert < nah) { nah = wert; fd = d; feind = q; bahn = frei; }
  });
  const zuZweit = finale(z), schwach = (p.leben <= w.bots.scheu || z.t < p.schutz + w.bots.rueckzugSek * w.takt) && !zuZweit && z.t >= h.mut, kampf = feind && (fd < 8 || zuZweit); // zu zweit kneift keiner, und wer lange genug in Deckung stand (h.mut), auch nicht mehr
  let m = null, md = 10;
  if (p.leben < w.leben) for (const q of z.manna) { const d = Math.sqrt(abstand2(p, q)); if (d < md && srBald - Math.sqrt(abstand2(q, z.sturm)) > 0 && erreichbar(z, p, q.x, q.y)) { md = d; m = q; } }
  if (m && !(schwach && fd < 3)) zu(m.x, m.y, md < 4 ? 2.6 : 1.8); else m = null;
  const quell = p.vorrat < w.angriffe && z.bauten.find((b) => b.art === 'brunnen' && abstand2(b, p) < 25); // am Brunnen lädt jeder schneller
  if (quell) { const kreis = w.spezial.brunnen.kreis - 0.5; if (abstand2(quell, p) > kreis * kreis) zu(quell.x, quell.y, 2); }
  if (kampf) {
    // Wer nachladen muss, gerade getroffen wurde oder nur noch ein Leben hat, sucht sich eine Wand. Sonst: ran, bis man trifft, und dann umkreisen
    const schutz = bahn && !m && !quell && (schwach || p.vorrat === 0) ? deckung(z, p, feind, srBald - 1) : null, will = schwach ? Math.max(weite + 3, 7.5) : weite * w.bots.nah;
    // Steht er hinter seiner Wand, wartet er dort. Aber nicht ewig: Mit vollem Vorrat traut er sich nach deckungSek wieder raus, sonst stünden zwei Angeschlagene bis zum Sturm da
    const steht = vomRand >= 1.6 && !m && (schutz ? abstand2(schutz, p) < 0.16 : !bahn && (schwach || p.vorrat === 0) && fd > 3);
    if (!steht) h.deckt = 0; else { e.lauf = 0; h.deckt = h.deckt || z.t; if (p.vorrat === w.angriffe && z.t - h.deckt > w.bots.deckungSek * w.takt) { h.mut = z.t + w.bots.mutSek * w.takt; h.deckt = 0; } }
    if (steht) h.seit = z.t; else if (schutz) zu(schutz.x, schutz.y, 2);
    else if (!bahn && (schwach || p.vorrat === 0)) { if (fd < 3) ziehen(feind.x, feind.y, -1); }
    else if (fd > will * (1 + w.bots.ruhe) || !bahn) zu(feind.x, feind.y, 1); else if (fd < will * (1 - w.bots.ruhe)) ziehen(feind.x, feind.y, -1.4); // dazwischen nur umkreisen, sonst zappelt er vor und zurück
    if (bahn && !schutz && fd < weite + 2) { const dx = (feind.x - p.x) / (fd || 1), dy = (feind.y - p.y) / (fd || 1); gx += -dy * h.seite * 0.8; gy += dx * h.seite * 0.8; }
  } else if (!m) { // nichts zu tun: jemanden suchen, im Busch lauern oder sich an der Stadt aufstellen
    const da = (h.zx - p.x) * (h.zx - p.x) + (h.zy - p.y) * (h.zy - p.y) < 0.6;
    if (z.t > h.streifen || (da && !imBusch(z, p.x, p.y)) || (h.zx - z.sturm.x) * (h.zx - z.sturm.x) + (h.zy - z.sturm.y) * (h.zy - z.sturm.y) > (srBald - 1) * (srBald - 1)) neuesZiel(z, i, h, srBald);
    if (da) e.lauf = 0; else zu(h.zx, h.zy, 0.6);
  }
  if (h.e.lauf && e.lauf) { const l = Math.sqrt(gx * gx + gy * gy) * w.bots.traegheit; gx += RX[h.e.richtung] * l; gy += RY[h.e.richtung] * l; } // dreht nicht bei jedem Gedanken um
  for (const g of z.g) { // ausweichen, je nach Können
    if (g.von === i) continue;
    if (w.figuren[g.art].bogen) { // raus aus dem Kreis, in dem der Krug landet
      const dx = p.x - g.zx, dy = p.y - g.zy, d = Math.sqrt(dx * dx + dy * dy);
      if (d < 1.7 && ((g.id * 37 + i * 11) % 100) / 100 < koennen) { gx += (d > 0.1 ? dx / d : -RY[g.q] * h.seite) * 3; gy += (d > 0.1 ? dy / d : RX[g.q] * h.seite) * 3; e.lauf = 7; } // genau in der Mitte: quer zur Flugbahn raus
      continue;
    }
    const dx = p.x - g.x, dy = p.y - g.y, vor = dx * RX[g.q] + dy * RY[g.q], seit = dx * -RY[g.q] + dy * RX[g.q];
    if (vor > 0 && vor < 5 && seit * seit < 2 && ((g.id * 37 + i * 11) % 100) / 100 < koennen) { const s = seit >= 0 ? 1 : -1; gx += -RY[g.q] * s * 3; gy += RX[g.q] * s * 3; e.lauf = 7; }
  }
  // hängt fest (halbe Sekunde kaum vom Fleck): kurz zur Seite ausweichen, beim nächsten Mal zur anderen
  if (abstand2(p, h) > 0.25 || !h.e.lauf) { h.x = p.x; h.y = p.y; h.seit = z.t; } else if (z.t - h.seit > 0.5 * w.takt) { h.umweg = z.t + Math.round(0.8 * w.takt); h.seite = -h.seite; h.x = p.x; h.y = p.y; h.seit = z.t; }
  const laenge = Math.sqrt(gx * gx + gy * gy);
  if (laenge < 0.05) e.lauf = 0;
  else if (z.t < h.umweg) [gx, gy] = [-gy * h.seite, gx * h.seite];
  else for (const b of z.bauten) { // um Wasserwände und Zelte herum statt dagegen
    if (b.von === i && !w.spezial[b.art].flach) continue;
    const dx = b.x - p.x, dy = b.y - p.y, vor = (dx * gx + dy * gy) / laenge, seit = (dx * -gy + dy * gx) / laenge;
    if (vor > 0 && vor < b.r + halb + 1.1 && seit * seit < (b.r + halb + 0.1) * (b.r + halb + 0.1)) { const s = seit > 0 ? -1 : 1, tx = -gy / laenge * s, ty = gx / laenge * s; gx += tx * laenge * 1.3; gy += ty * laenge * 1.3; break; }
  }
  // Steht dort eine Wand, die nächste freie Richtung daneben nehmen
  e.richtung = richtungVon(gx, gy);
  if (e.lauf) suche: for (let d = 0; d <= 96; d += 16) for (const s of [h.seite, -h.seite]) { const q = (e.richtung + s * d + 256) & 255; if (laufFrei(z, p.x, p.y, p.x + RX[q] * 0.8, p.y + RY[q] * 0.8)) { e.richtung = q; break suche; } }
  if (feind && bahn && fd < weite + (a.nahkampf ? a.breit + w.koerper - 0.25 : 0.4) && zufall(z) < w.bots.feuer) {
    const t = fd / a.flug * koennen, fehler = (zufall(z) - 0.5) * 2 * (1 - koennen) * w.bots.daneben;
    e.ziel = (richtungVon(feind.x + feind.vx * t - p.x, feind.y + feind.vy * t - p.y) + Math.round(fehler) + 256) & 255;
    e.feuer = 1;
    if (a.bogen) e.weit = Math.min(15, Math.max(1, Math.round((fd + (zufall(z) - 0.5) * 3 * (1 - koennen)) / weite * 15)));
    if (p.spezial >= w.spezial.treffer && a.spezial !== 'griff' && a.spezial !== 'brunnen' && zufall(z) < 0.3) e.spezial = 1;
  }
  if (feind && p.spezial >= w.spezial.treffer && zufall(z) < 0.3) {
    if (a.spezial === 'griff' && bahn && fd > 1.5 && fd < w.spezial.griff.abstand + 0.6 && z.t >= feind.schutz) { e.ziel = richtungVon(feind.x - p.x, feind.y - p.y); e.spezial = 1; e.feuer = 0; }
    if (a.spezial === 'brunnen' && kampf && p.vorrat <= 1) { e.ziel = richtungVon(p.x - feind.x, p.y - feind.y); e.spezial = 1; e.feuer = 0; } // hinter sich, da kommt der andere nicht so leicht hin
  }
  h.e = e;
  return e;
}
// Wohin, wenn gerade nichts los ist: zum nächsten Gegner, in einen Busch oder an die Stadt. Kurz vor der letzten Posaune eher an die Stadt.
function neuesZiel(z, i, h, rund) {
  const w = z.w, p = z.p[i], wahl = zufall(z), spaet = posaunen(z) >= w.posaunen.anzahl - 2, { buesche, start } = raster(w);
  h.streifen = z.t + Math.round((3 + 4 * zufall(z)) * w.takt); h.zx = z.sturm.x; h.zy = z.sturm.y;
  const sitzt = imBusch(z, p.x, p.y); let da = false;
  if (wahl < (spaet ? 0.25 : w.bots.jagd)) { let nah = Infinity; for (const [j, q] of z.p.entries()) { const d = Math.sqrt(abstand2(p, q)) * (0.6 + 0.8 * zufall(z)); if (q !== p && !q.platz && sieht(z, i, j) && d < nah) { nah = d; h.zx = q.x; h.zy = q.y; da = true; } }
    if (!da) { // sieht er keinen, schaut er nach, wo einer sein könnte: an einer der anderen Startecken (nur, wenn dort noch kein Sturm ist)
      const orte = start.filter(([x, y]) => abstand2({ x, y }, p) > 64 && abstand2({ x, y }, z.sturm) < (rund - 1.5) * (rund - 1.5)); if (orte.length) { [h.zx, h.zy] = orte[Math.floor(zufall(z) * orte.length)]; da = true; h.streifen += 4 * w.takt; }
    }
  }
  if (!da) { // Zufall: Die Nachbarecken sind gleich weit weg, sonst träfe es immer dieselbe Nummer
    const ringsum = spaet || wahl > 0.8; let nah = Infinity;
    for (const [x, y] of buesche) { // Busch in der Nähe, mit etwas Zufall; ringsum = nur die vor der Stadt
      const o = { x, y }; if (sitzt && abstand2(p, o) < 16) continue; // hier hat er gerade gelauert, der eigene Busch wäre immer der nächste
      const zurMitte = abstand2(o, z.sturm), d = Math.sqrt(abstand2(p, o)) * (0.6 + 0.8 * zufall(z));
      if (d < nah && zurMitte < (rund - 1.5) * (rund - 1.5) && (!ringsum || zurMitte < 100)) { nah = d; h.zx = x; h.zy = y; }
    }
    if (nah < Infinity) h.streifen = z.t + Math.round((w.bots.lauernSek[0] + (w.bots.lauernSek[1] - w.bots.lauernSek[0]) * zufall(z)) * w.takt); // mit Weg dorthin
  }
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
  for (const p of z.p) { n(p.x); n(p.y); n(p.leben); n(p.treffer); n(p.schutz); n(p.sturm); n(p.vorrat); n(p.laden); n(p.platz); n(p.ko); n(p.spezial); n(p.haft); n(p.sprung); }
  for (const m of z.manna) { n(m.x); n(m.y); } for (const g of z.g) { n(g.x); n(g.y); } for (const c of z.bauten) { n(c.x); n(c.bis); }
  return (h >>> 0).toString(16);
}
