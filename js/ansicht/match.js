// ANSICHT: Match-Spiel in der Wüste (ab 1.26.0) – zeichnet eine Runde auf das Canvas. Rechnet nichts am Spielstand:
// Regeln in js/logik/match.js, Maße/Farben in design/match.js, Anzeige und Menüs in js/ansicht/matchmenue.js.
// Zwischen zwei Rechenschritten (30 je Sekunde) wird weich übergeblendet, deshalb läuft es auch mit 60 oder 120 Bildern rund.
import { TEXTE } from '../inhalte/texte.js';
import { MATCH_BILD as B } from '../../design/match.js';
import { MATCH_BOGEN as BOGEN } from '../../design/matchbogen.js';
import { sieht, sturmRadius, groesse, reichweite, spezialOrte, RX, RY } from '../logik/match.js';

const F = B.farben, D = B.ding, T = TEXTE.match;
// Blickrichtung (Achtel, 0 = rechts, im Uhrzeigersinn) → [Reihe im Bogen, gespiegelt]
const REIHE = [[2, false], [1, false], [0, false], [1, true], [2, true], [3, true], [4, false], [3, false]];
const mal = (a, b, t) => a + (b - a) * t;
const eins = (v) => Math.min(1, Math.max(0, v));

export function matchBildEinrichten(leinwand, bilder, ruhig) {
  const c = leinwand.getContext('2d');
  let b = 0, h = 0, E = 1, E1 = 1, dichte = 1; // Pixel; E = Pixel je Feld, E1 = ohne Zurückgehen der Kamera
  const kam = { x: 12, y: 12, auf: 1, da: false };
  let teilchen = [], kruemel = [], knalle = [], zahlen = [], fig = [], ruck = 0;

  function messen(breite, hoehe) {
    dichte = Math.min(window.devicePixelRatio || 1, B.schaerfe);
    b = Math.round(breite * dichte); h = Math.round(hoehe * dichte);
    if (leinwand.width !== b || leinwand.height !== h) { leinwand.width = b; leinwand.height = h; }
    E1 = E = Math.sqrt(b * h / (B.sicht.breite * B.sicht.tiefe * B.schraeg));
    kam.da = false;
  }
  const X = (x) => (x - kam.x) * E + b / 2;
  const Y = (y, hoch = 0) => (y - kam.y) * E * B.schraeg + h / 2 - hoch * E * B.hoehe;
  const imBild = (x, y, rand = 3) => { const sx = X(x), sy = Y(y); return sx > -rand * E && sx < b + rand * E && sy > -rand * E && sy < h + rand * E; };

  // Bild so setzen, dass sein Bodenpunkt auf (x, y) steht. o = { gross, spiegeln, alpha, hoch, quer, drehen, teil: [sx, sy, sb, sh], px, mitte }
  function bild(name, x, y, o = {}) {
    const i = bilder[name], t = o.teil, sb = t ? t[2] : i.width, sh = t ? t[3] : i.height;
    const k = E / (o.px || D.px) * (o.gross || 1), w = sb * k * (o.quer || 1), hh = sh * k * (o.lang || 1);
    c.save();
    if (o.alpha !== undefined) c.globalAlpha = o.alpha;
    // Fußpunkt bleibt stehen, wenn sich die Figur streckt
    c.translate(X(x), Y(y, o.hoch || 0));
    if (o.drehen) c.rotate(o.drehen);
    if (o.spiegeln) c.scale(-1, 1);
    const oben = -hh / 2 - (o.mitte || 0) * B.hoehe * E * (o.gross || 1) * (o.lang || 1);
    if (t) c.drawImage(i, t[0], t[1], sb, sh, -w / 2, oben, w, hh); else c.drawImage(i, -w / 2, oben, w, hh);
    if (o.blitz) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = o.blitz; if (t) c.drawImage(i, t[0], t[1], sb, sh, -w / 2, oben, w, hh); else c.drawImage(i, -w / 2, oben, w, hh); }
    c.restore();
  }
  // Einzelbild einer Figur, steht mit dem Fußpunkt auf (x, y)
  function figurBild(art, nr, x, y, gross, o) {
    const i = bilder[art], [sx, sy, sb, sh, fx, fy] = BOGEN[art].bilder[nr], k = E / BOGEN.px * gross;
    c.save(); c.globalAlpha = o.alpha; c.translate(X(x), Y(y, o.hoch)); c.scale(o.spiegeln ? -k : k, k * o.lang);
    c.drawImage(i, sx, sy, sb, sh, -fx, -fy, sb, sh);
    if (o.blitz) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = o.blitz * o.alpha; c.drawImage(i, sx, sy, sb, sh, -fx, -fy, sb, sh); }
    c.restore();
  }
  function kreis(x, y, r, farbe, rand, dick) {
    c.beginPath(); c.ellipse(X(x), Y(y), Math.max(0, r * E), Math.max(0, r * E * B.schraeg), 0, 0, Math.PI * 2);
    if (farbe) { c.fillStyle = farbe; c.fill(); }
    if (rand) { c.strokeStyle = rand; c.lineWidth = dick * E; c.stroke(); }
  }
  const schrift = (gross) => `${Math.round(gross * E)}px "Lilita One", sans-serif`;
  function text(s, sx, sy, gross, farbe, alpha = 1) {
    c.globalAlpha = alpha; c.font = schrift(gross); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.strokeStyle = F.kontur; c.lineWidth = gross * E * 0.26; c.strokeText(s, sx, sy); c.fillStyle = farbe; c.fillText(s, sx, sy); c.globalAlpha = 1;
  }

  function spritzen(x, y, hoch, farben, n, kraft, gross = 0.09) {
    if (!imBild(x, y)) return;
    for (let i = 0; i < (ruhig ? Math.ceil(n / 3) : n) && teilchen.length < B.hoechstensTeilchen; i++) {
      const a = Math.random() * Math.PI * 2, v = kraft * (0.4 + Math.random() * 0.8);
      teilchen.push({ x, y, h: hoch, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vh: 1.5 + Math.random() * 3, alt: 0, bis: 0.35 + Math.random() * 0.35, farbe: farben[i % farben.length], gross: gross * (0.6 + Math.random() * 0.8) });
    }
  }
  // Manna, das beim Treffer verloren ist: fliegt kurz heraus und löst sich auf (das andere landet und bleibt liegen)
  function zerfallen(e, f) {
    if (!imBild(e.x, e.y)) return;
    for (let i = e.fliegt; i < e.weg && kruemel.length < 12; i++) { const a = Math.random() * Math.PI * 2, v = 1.2 + Math.random() * 1.6; kruemel.push({ x: e.x, y: e.y, hoch: 0.9 * f.gr, vx: Math.cos(a) * v, vy: Math.sin(a) * v, alt: 0 }); }
  }
  const zahl = (s, x, y, farbe, gross = 0.5, hoch = 2.1) => { if (zahlen.length < 24) zahlen.push({ s, x, y, farbe, gross, hoch, alt: 0 }); };

  const neben = (x, f) => x + 0.5 + 0.6 * f.gr; // rechts neben der Figur, damit die Mannazahl über dem Kopf lesbar bleibt
  // Mehrere Manna kurz nacheinander: eine Zahl, die hochzählt, statt vieler „+1“ übereinander
  let plus = null;
  function plusZahl(e, f) {
    if (plus && plus.alt < 0.45 && zahlen.includes(plus)) { plus.n++; plus.s = T.plus(plus.n); plus.alt = 0.05; plus.x = neben(e.x, f); plus.y = e.y; return; }
    zahl(T.plus(1), neben(e.x, f), e.y, F.manna, 0.5, 0.6 * f.gr);
    plus = zahlen[zahlen.length - 1]; if (plus) plus.n = 1;
  }

  // Neue Runde: alles auf Anfang
  function neu(z) {
    teilchen = []; kruemel = []; knalle = []; zahlen = []; ruck = 0; kam.da = false;
    kam.auf = 1;
    fig = z.p.map((p) => ({ weg: 0, blitz: 0, angriff: 0, gr: groesse(p, z.w), plus: 0, durch: 1, x: p.x, y: p.y, um: 0, puls: Math.random() * 6 }));
  }

  // Ereignisse eines Rechenschritts in Effekte übersetzen
  function ereignis(e) {
    const f = fig[e.i], ich = e.i === 0;
    if (e.art === 'schuss') { f.angriff = B.dauer.angriffMs; if (e.figur === 'paulus') spritzen(e.x, e.y, f.gr, F.holz, 2, 1.2, 0.06); } else if (e.art === 'treffer') {
      f.blitz = B.dauer.blitzMs; if (ich && !ruhig) ruck = 1;
      if (e.weg && (ich || e.von === 0)) zahl(T.minus(e.weg), neben(e.x, f), e.y, ich ? F.schaden : F.schadenDu, 0.6, 1.1 * f.gr);
      spritzen(e.x, e.y, 0.9 * f.gr, F.funke, 5 + Math.min(8, e.weg), 3 + f.gr); zerfallen(e, f);
    } else if (e.art === 'geschuetzt' || e.art === 'abgefangen') spritzen(e.x, e.y, 0.8, e.was === 'saeule' || e.was === 'wasserwand' ? F.wasser : F.holz, 6, 2.4);
    else if (e.art === 'manna') { f.plus = 1; spritzen(e.x, e.y, 0.4, F.funke, 5, 2, 0.07); if (ich) plusZahl(e, f); } else if (e.art === 'weht') { spritzen(e.x, e.y, 0.6, [F.staub], 5, 2.4, 0.1); if (ich) zahl(T.minus(1), neben(e.x, f), e.y, F.schaden, 0.6, 1.1 * f.gr); } else if (e.art === 'verweht') spritzen(e.x, e.y, 0.1, [F.staub], 3, 1.6, 0.08);
    else if (e.art === 'ko') { // erledigt: Knall und weg (Wunsch Lukas 27.12.2026: wie in anderen Spielen)
      knalle.push({ x: e.x, y: e.y, alt: 0, dreh: Math.random() }); spritzen(e.x, e.y, 0.7, [...F.funke, F.staub, F.schrift], 34, 6, 0.16);
      if (!ruhig && (ich || e.von === 0)) ruck = ich ? 1.8 : 1;
    } else if (e.art === 'spezial') spritzen(e.x, e.y, 0.3, e.was === 'zelt' ? [F.staub] : F.wasser, 14, 3.2, 0.12);
  }
  const konfetti = () => { const p = fig[0]; if (!ruhig) for (let i = 0; i < 4; i++) spritzen(p.x, p.y, 1.6 + i * 0.4, F.konfetti, 14, 5, 0.12); };

  // Knall beim Erledigen: Zackenstern in der Luft, Druckwelle am Boden
  function knallMalen(k) {
    const n = B.knall, a = k.alt, stern = eins(a / n.sternBis), auf = eins(stern / 0.4), zu = eins((stern - 0.4) / 0.6), r = n.stern * (0.45 + 0.55 * Math.sqrt(auf)) * (1 - zu * zu) * E; // springt auf, schrumpft weg
    c.globalAlpha = 1 - a; kreis(k.x, k.y, n.welle * Math.sqrt(a), null, F.schrift, 0.22 * (1 - a) + 0.02);
    c.globalAlpha = 1;
    if (stern < 1) for (const [teil, farbe] of [[1, F.kontur], [0.88, F.funke[1]], [0.55, F.schrift]]) {
      c.beginPath();
      for (let i = 0; i < n.zacken * 2; i++) { const w = (i / n.zacken + k.dreh) * Math.PI, l = r * teil * (i % 2 ? 0.56 : 1); c.lineTo(X(k.x) + Math.cos(w) * l, Y(k.y, 0.7) + Math.sin(w) * l); }
      c.closePath(); c.fillStyle = farbe; c.fill();
    }
  }

  // ---------- eine Figur ----------
  function figur(z, i, zeit) {
    const p = z.p[i], f = fig[i], m = B.figur;
    const [reihe, spiegeln] = REIHE[Math.round(p.blick / 32) & 7];
    const weg = p.platz > 1 ? f.um : 0, laeuft = p.lauf > 0 && !z.ende, spalte = f.angriff > 0 ? 7 : laeuft ? 1 + Math.floor((f.weg / m.schrittLaenge % 1) * 6) : 0;
    const atmen = laeuft || ruhig ? 1 : 1 + 0.018 * Math.sin(zeit * 3 + f.puls), jubel = z.ende && p.platz === 1 && !ruhig ? Math.abs(Math.sin(zeit * 7)) * 0.5 : 0;
    const geschuetzt = !p.platz && z.t < p.schutz; // letztes Manna weg: blinkt, solange ihn nichts treffen kann
    figurBild(p.art, reihe * 8 + spalte, f.x, f.y, m.gross * f.gr * (1 + 0.1 * f.plus + B.knall.auf * weg), { // erledigt: bläht sich weiß auf und ist weg
      spiegeln, hoch: jubel, lang: atmen * (f.angriff > 0 ? 1.04 : 1), alpha: f.durch * (geschuetzt ? (ruhig || Math.sin(zeit * 28) > 0 ? 0.55 : 0.9) : 1), blitz: weg ? 0.9 : f.blitz > 0 ? 0.65 * f.blitz / B.dauer.blitzMs : 0,
    });
  }
  // Statt Lebensbalken: die Mannazahl über dem Kopf, sie wächst mit. Bei dir steht „Du“ davor.
  const breiten = new Map();
  function schild(z, i, du, zeit) {
    const p = z.p[i], f = fig[i], g = B.zahl.gross + B.zahl.je * f.gr, leer = !p.manna, farbe = leer ? F.gefahr : i ? F.schrift : F.du;
    const gross = g * (leer && !ruhig ? 1.15 + 0.15 * Math.sin(zeit * 9) : 1) * (1 + 0.2 * f.plus), n = String(p.manna), sy = Math.max(gross * E * 0.7, Y(f.y) - B.figur.kopf * B.figur.gross * f.gr * E - gross * 0.35 * E);
    const breit = (s) => { let w = breiten.get(s); if (w === undefined) { c.font = schrift(1); w = c.measureText(s).width / Math.round(E); breiten.set(s, w); } return w * gross * E; };
    const mb = bilder.manna, mw = gross * B.zahl.bild * E * 1.25, mh = mw * mb.height / mb.width, luft = 0.1 * E, bn = breit(n), bd = i ? 0 : breit(du) + luft;
    let x = X(f.x) - (bd + mw + luft * 0.4 + bn) / 2;
    if (!i) { text(du, x + (bd - luft) / 2, sy, gross, farbe); x += bd; }
    c.drawImage(mb, x, sy - mh / 2, mw, mh); text(n, x + mw + luft * 0.4 + bn / 2, sy, gross, farbe);
  }
  // Dein Kreis am Boden zeigt vorne deine drei Angriffe (statt eines Balkens)
  function deinKreis(z, zeit) {
    const p = z.p[0], f = fig[0], n = z.w.angriffe, rad = 0.72 * f.gr + 0.08, dick = 0.1 + 0.03 * f.gr, stueck = Math.PI * 1.1 / n;
    const teil = (von, bis, farbe, dicke) => { c.beginPath(); c.ellipse(X(f.x), Y(f.y), rad * E, rad * E * B.schraeg, 0, von, bis); c.strokeStyle = farbe; c.lineWidth = dicke * E; c.stroke(); };
    c.globalAlpha = 0.25; kreis(f.x, f.y, rad, F.du); c.globalAlpha = 1; c.lineCap = 'butt';
    teil(0, Math.PI * 2, F.leer, dick * 0.55);
    for (let k = 0; k < n; k++) { // von links nach rechts, vorne unten
      const von = Math.PI * 1.05 - (k + 1) * stueck + 0.06, bis = Math.PI * 1.05 - k * stueck - 0.06, voll = k < p.vorrat ? 1 : k === p.vorrat ? p.laden / (z.w.ladenSek * z.w.takt) : 0;
      teil(von, bis, F.leer, dick); if (voll) { c.globalAlpha = voll === 1 ? 1 : 0.55; teil(bis - (bis - von) * voll, bis, F.du, dick); c.globalAlpha = 1; }
    }
    if (p.spezial >= z.w.spezial.treffer) { c.globalAlpha = ruhig ? 0.8 : 0.5 + 0.4 * Math.sin(zeit * 6); kreis(f.x, f.y, rad + 0.17, null, F.spezialRand, 0.07); c.globalAlpha = 1; }
  }

  // Zielhilfe auf dem Boden, solange der rechte Daumen zieht. ziel = { richtung, spezial }
  function zielZeigen(z, ziel) {
    const p = z.p[0], a = z.w.figuren[p.art], f = fig[0], dx = RX[ziel.richtung], dy = RY[ziel.richtung];
    if (ziel.spezial) { for (const [x, y] of spezialOrte(z, 0, ziel.richtung)) kreis(x, y, z.w.spezial[a.spezial].radius, F.spezial, F.spezialRand, 0.05); return; }
    const br = a.breit * f.gr, weite = reichweite(p, z.w), ecke = (l, q) => [X(f.x + dx * l - dy * q), Y(f.y + dy * l + dx * q)];
    c.beginPath(); c.moveTo(...ecke(0.6 * f.gr, -br * 0.8)); c.lineTo(...ecke(weite, -br)); c.lineTo(...ecke(weite + br * 0.45, 0)); c.lineTo(...ecke(weite, br)); c.lineTo(...ecke(0.6 * f.gr, br * 0.8)); c.closePath();
    c.fillStyle = F.zielen; c.fill(); c.strokeStyle = F.zielenRand; c.lineWidth = 0.05 * E; c.stroke();
  }

  // Wo ein Manna gerade ist: fällt vom Himmel, fliegt im Bogen aus einer Figur heraus oder liegt da
  function mannaOrt(m, z, t) {
    const w = z.w.manna, raus = m.ox !== null, rest = eins((m.ab - z.t - t) / ((raus ? w.fliegtSek : w.fallSek) * z.w.takt)), weg = 1 - rest;
    if (!rest || !raus) return { x: m.x, y: m.y, hoch: rest * B.mannaHoehe, rest };
    return { x: mal(m.ox, m.x, weg), y: mal(m.oy, m.y, weg), hoch: rest * B.platzen.hoch + 4 * weg * rest * B.platzen.bogen, rest };
  }

  // Staub über allem, was draußen liegt. Die Wolken am Rand kommen extra (wolken), damit Figuren vor ihnen stehen können.
  const sturmFern = (r) => r > 0 && Math.max(b, h) * Math.SQRT2 < r * E * B.schraeg * 0.6;
  function sturmMalen(z, r, zeit) {
    if (sturmFern(r)) return;
    c.save();
    c.beginPath(); c.rect(0, 0, b, h); if (r > 0.05) c.ellipse(X(z.sturm.x), Y(z.sturm.y), r * E, r * E * B.schraeg, 0, 0, Math.PI * 2, true);
    c.fillStyle = F.sturm; c.fill('evenodd'); c.clip('evenodd');
    c.strokeStyle = F.fetzen; c.lineWidth = 0.07 * E; c.lineCap = 'round'; c.beginPath();
    for (let i = 0; i < 16; i++) { // Windstreifen
      const v = 0.5 + (i * 7 % 10) / 12, x = ((i * 0.37 + (ruhig ? 0 : zeit * v)) % 1.3 - 0.15) * b, y = (i * 0.618 % 1) * h, l = (0.6 + (i % 4) * 0.35) * E;
      c.moveTo(x, y); c.quadraticCurveTo(x + l * 0.5, y - 0.12 * E, x + l, y);
    }
    c.stroke(); c.restore();
  }
  function wolken(z, r, zeit, dinge) {
    if (sturmFern(r) || r <= 0.05) return;
    const n = Math.min(120, Math.max(8, Math.ceil(2 * Math.PI * r / B.wolkenAbstand))), dreh = ruhig ? 0 : zeit * 0.08;
    const alpha = mal(B.wolkenDuenn, 1, eins(r / B.wolkenVollAb)); // macht der Sturm ganz dicht, werden die Wolken durchsichtig: Man sieht bis zum Schluss, was passiert
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + dreh, x = z.sturm.x + Math.cos(a) * (r + 0.75), y = z.sturm.y + Math.sin(a) * (r + 0.75) + Math.max(0, Math.sin(a)) * B.wolkenVorn;
      if (imBild(x, y, 1.5)) dinge.push([y, () => bild('sturm' + (i & 1), x, y, { alpha, mitte: D.sturm.hoch, gross: 0.82 + (i % 3) * 0.1 + (ruhig ? 0 : 0.05 * Math.sin(zeit * 2.4 + i * 1.7)), spiegeln: i % 4 > 1 })]);
    }
  }

  // Steht hinter Riese i jemand, den er verdeckt? Dann wird er durchsichtig.
  const verdeckt = (z, sichtbar, i) => z.p.some((o, j) => {
    const f = fig[i], g = fig[j], m = B.figur;
    return j !== i && !o.platz && sichtbar[j] && f.gr > g.gr * m.durchAb && g.y < f.y && (f.y - g.y) * B.schraeg < m.kopf * m.gross * f.gr && Math.abs(f.x - g.x) < m.halb * m.gross * f.gr + 0.3 * g.gr;
  });
  // Steht jemand unter einem Knopf (Mitte und Halbmesser in Bühnen-Pixeln)? Dann blendet die Anzeige ihn ab.
  const unterKnopf = (z, x, y, r) => fig.some((f, i) => !z.p[i].platz && (i === 0 || sieht(z, 0, i)) && Math.hypot(X(f.x) / dichte - x, Y(f.y, 0.7 * f.gr) / dichte - y) < r + 0.6 * f.gr * E / dichte);

  // z = Runde, alt = Stand davor (für weiche Übergänge), t = Anteil zwischen beiden 0…1, dt in s, ziel = null | { richtung, spezial }, du = Schild über dir
  function zeichnen(z, alt, t, dt, zeit, ziel, du) {
    const ms = dt * 1000, w = z.w, sichtbar = z.p.map((p, i) => i === 0 || sieht(z, 0, i));
    z.p.forEach((p, i) => {
      const f = fig[i], a = alt.p[i] || p, x = mal(a.x, p.x, t), y = mal(a.y, p.y, t);
      f.weg += Math.sqrt((x - f.x) * (x - f.x) + (y - f.y) * (y - f.y)); f.x = x; f.y = y;
      f.gr += (groesse(p, w) - f.gr) * Math.min(1, dt * 9); f.blitz = Math.max(0, f.blitz - ms); f.angriff = Math.max(0, f.angriff - ms); f.plus = Math.max(0, f.plus - dt * 5);
      if (p.platz > 1) f.um = Math.min(1, f.um + ms / B.dauer.erledigtMs);
    });
    z.p.forEach((p, i) => { fig[i].durch += ((!p.platz && verdeckt(z, sichtbar, i) ? B.figur.durch : 1) - fig[i].durch) * Math.min(1, dt * 10); });
    // Kamera geht zurück, wenn du oder jemand in deiner Nähe riesig ist, folgt dir weich und bleibt in der Karte
    const k = B.kamera; let riese = fig[0].gr;
    z.p.forEach((p, i) => { if (i && !p.platz && sichtbar[i] && Math.abs(fig[i].x - fig[0].x) < k.nah && Math.abs(fig[i].y - fig[0].y) < k.nah) riese = Math.max(riese, fig[i].gr); });
    // Ist der Kampfplatz fast erreicht, zeigt die Kamera ihn ganz und bleibt stehen: So sieht man jeden Schuss kommen
    const sr = sturmRadius(z, z.t - 1 + t), platz = w.sturm.platz, an = eins((platz + k.platzAb - sr) / k.platzAb), da = an * an * (3 - 2 * an);
    const nah = 1 / (1 + k.auf * Math.max(0, riese - 1)), ganz = Math.min(nah, h / (2 * platz + k.platzLuft) / B.schraeg / E1, b / (2 * platz + 2) / E1);
    const auf = mal(nah, ganz, da); kam.auf += (auf - kam.auf) * (kam.da ? 1 - Math.pow(1 - k.aufWeich, dt * 60) : 1); E = E1 * kam.auf;
    const hb = b / E / 2, ht = h / E / B.schraeg / 2, rand = B.kamera.rand, klemmen = (v, halb) => (2 * halb >= w.feld + 2 * rand ? w.feld / 2 : Math.min(w.feld + rand - halb, Math.max(halb - rand, v)));
    const zx = mal(klemmen(fig[0].x, hb), z.sturm.x, da), zy = mal(klemmen(fig[0].y - k.tiefer * Math.max(0, fig[0].gr - 1), ht), z.sturm.y - k.platzHoch, da), q = kam.da ? 1 - Math.pow(1 - B.kamera.weich, dt * 60) : 1;
    kam.x += (zx - kam.x) * q; kam.y += (zy - kam.y) * q; kam.da = true;
    ruck = Math.max(0, ruck - dt * 5);

    c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.fillStyle = F.grund; c.fillRect(0, 0, b, h);
    if (ruck > 0) c.translate(Math.sin(zeit * 90) * ruck * B.kamera.ruck * dichte, Math.cos(zeit * 77) * ruck * B.kamera.ruck * 0.6 * dichte);
    const bb = B.boden.breite * E, bh = bb * bilder.boden.height / bilder.boden.width;
    c.drawImage(bilder.boden, X(w.feld / 2) - bb / 2, Y(w.feld / 2) - bh / 2, bb, bh);

    // am Boden: Schatten, dein Kreis, Landeplätze, Zielhilfe
    for (const [x, y, r] of w.felsen) kreis(x + 0.25, y + 0.12, r * 1.1, F.schatten);
    for (const [x, y, r] of w.buesche) kreis(x + 0.2, y + 0.1, r * 0.98, F.schatten);
    for (const m of z.manna) {
      const o = mannaOrt(m, z, t);
      if (!imBild(o.x, o.y)) continue;
      kreis(o.x, o.y, 0.36 * (1 - o.rest * 0.6), F.schatten);
      if (o.rest > 0 && m.ox === null) kreis(m.x, m.y, 0.45 + o.rest * 0.5, null, F.mannaZiel, 0.05);
    }
    if (!z.p[0].platz) deinKreis(z, zeit);
    fig.forEach((f, i) => { if (sichtbar[i] && f.um < 1) kreis(f.x + 0.1 * f.gr, f.y + 0.04, 0.6 * f.gr, F.schatten); });
    if (ziel && !z.p[0].platz) zielZeigen(z, ziel);

    // Was im Sturm steht, kommt zuerst und verschwindet im Staub. Alles andere danach, von hinten nach vorne, samt den Wolken am Rand.
    const dinge = [], imStaub = [], ich = fig[0], hin = (x, y) => ((x - z.sturm.x) * (x - z.sturm.x) + (y - z.sturm.y) * (y - z.sturm.y) > (sr + 0.6) * (sr + 0.6) ? imStaub : dinge);
    w.felsen.forEach(([x, y, r], i) => { if (imBild(x, y)) hin(x, y).push([y, () => bild('fels' + (i & 1), x, y, { mitte: D.fels.hoch, gross: r / D.fels.radius, spiegeln: i % 4 > 1 })]); });
    w.buesche.forEach(([x, y, r], i) => {
      if (!imBild(x, y)) return;
      const drin = !z.p[0].platz && (ich.x - x) * (ich.x - x) + (ich.y - y) * (ich.y - y) < r * r;
      hin(x, y).push([y + 0.55, () => bild('busch' + (i & 1), x, y, { mitte: D.busch.hoch, gross: r / D.busch.radius * 1.12, spiegeln: i % 4 > 1, alpha: drin ? 0.55 : 1, lang: ruhig ? 1 : 1 + 0.02 * Math.sin(zeit * 1.6 + i * 2) })]);
    });
    B.palmen.forEach(([x, y, g, s]) => { if (imBild(x, y, 5)) hin(x, y).push([y, () => { kreis(x + 0.4, y + 0.15, 0.6 * g, F.schatten); bild('palme', x, y, { mitte: D.palme.hoch, gross: g, spiegeln: s, drehen: ruhig ? 0 : 0.012 * Math.sin(zeit * 1.1 + x) }); }]); });
    for (const m of z.manna) {
      const o = mannaOrt(m, z, t);
      if (!imBild(o.x, o.y, 5)) continue;
      dinge.push([o.y, () => bild('manna', o.x, o.y, { mitte: D.manna.hoch, hoch: o.hoch + (o.rest || ruhig ? 0 : 0.05 + 0.05 * Math.sin(zeit * 4 + m.id)), gross: o.rest ? 1.05 : 0.95, drehen: o.rest && m.ox !== null && !ruhig ? o.rest * 5 * (m.id % 2 ? 1 : -1) : 0 })]);
    }
    for (const k of z.bauten) {
      const auf = eins((z.t + t - k.seit) / 5), zu = eins((k.bis - z.t) / 8), g = (auf < 1 ? auf * (1 + 0.35 * (1 - auf)) : 1) * (0.4 + 0.6 * zu);
      const zelt = k.art === 'zelt', m = zelt ? D.zelt : D.saeule;
      dinge.push([k.y, () => { kreis(k.x + 0.15, k.y + 0.08, k.r * 1.05 * g, F.schatten); bild(zelt ? 'zelt' : 'saeule', k.x, k.y, { mitte: m.hoch, gross: k.r / m.radius * g, lang: zelt || ruhig ? 1 : 1 + 0.05 * Math.sin(zeit * 9 + k.id) }); }]);
    }
    for (const g of z.g) {
      const a = alt.g.get(g.id), x = a ? mal(a.x, g.x, t) : g.x, y = a ? mal(a.y, g.y, t) : g.y;
      if (!imBild(x, y)) continue;
      if (g.art === 'mose') {
        const [reihe, spiegeln] = REIHE[Math.round(g.q / 32) & 7], m = D.welle, da = eins((z.t + t - g.seit) / 4);
        dinge.push([y, () => bild('welle', x, y, { mitte: m.hoch, teil: [reihe * m.b, 0, m.b, m.h], spiegeln, px: m.px, gross: (0.55 + 0.35 * da) * g.gross, alpha: Math.min(1, 0.35 + (g.weite - g.weg) * 1.2) })]);
        if (!ruhig && Math.random() < dt * 20) spritzen(x, y, 0.3, F.wasser, 1, 1.4, 0.06);
      } else dinge.push([y, () => { kreis(x, y + 0.05, 0.22 * g.gross, F.schatten); bild('hering', x, y, { px: D.hering.px, hoch: B.flughoehe * g.gross, gross: 0.35 + 0.7 * g.gross, drehen: Math.atan2(RY[g.q] * B.schraeg, RX[g.q]) }); }]);
    }
    z.p.forEach((p, i) => { if (sichtbar[i] && fig[i].um < 1) dinge.push([fig[i].y, () => figur(z, i, zeit)]); });
    wolken(z, sr, zeit, dinge);
    const hinten = (p, r) => p[0] - r[0];
    for (const [, malen] of imStaub.sort(hinten)) malen();
    sturmMalen(z, sr, zeit);
    for (const [, malen] of dinge.sort(hinten)) malen();

    teilchen = teilchen.filter((p) => {
      p.alt += dt; if (p.alt >= p.bis) return false;
      p.x += p.vx * dt; p.y += p.vy * dt; p.h = Math.max(0, p.h + p.vh * dt); p.vh -= 11 * dt;
      c.globalAlpha = 1 - (p.alt / p.bis) * (p.alt / p.bis); c.fillStyle = p.farbe; c.beginPath(); c.arc(X(p.x), Y(p.y, p.h), p.gross * E, 0, Math.PI * 2); c.fill();
      return true;
    });
    c.globalAlpha = 1;
    knalle = knalle.filter((k) => { k.alt += ms / B.dauer.knallMs; if (k.alt >= 1) return false; knallMalen(k); return true; });
    kruemel = kruemel.filter((p) => {
      p.alt += ms / B.dauer.zerfallMs; if (p.alt >= 1) return false;
      p.x += p.vx * dt; p.y += p.vy * dt;
      bild('manna', p.x, p.y, { mitte: D.manna.hoch, hoch: p.hoch + 1.4 * p.alt, gross: 1 - 0.6 * p.alt, alpha: 1 - p.alt * p.alt });
      return true;
    });
    z.p.forEach((p, i) => { if (!p.platz && sichtbar[i]) schild(z, i, du, zeit); });
    zahlen = zahlen.filter((n) => {
      n.alt += ms / B.dauer.zahlMs; if (n.alt >= 1) return false;
      text(n.s, X(n.x), Y(n.y, n.hoch + n.alt * 1.1), n.gross * (n.alt < 0.15 ? 0.7 + n.alt * 3 : 1.15 - n.alt * 0.2), n.farbe, n.alt > 0.6 ? (1 - n.alt) / 0.4 : 1);
      return true;
    });
  }
  const aufraeumen = () => { leinwand.width = 0; leinwand.height = 0; }; // gibt den Grafikspeicher frei (iPhone)
  return { messen, neu, ereignis, zeichnen, konfetti, unterKnopf, aufraeumen };
}
