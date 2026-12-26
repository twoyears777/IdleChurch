// ANSICHT: Match-Spiel in der Wüste (ab 1.26.0) – zeichnet eine Runde auf das Canvas. Rechnet nichts am Spielstand:
// Regeln in js/logik/match.js, Maße/Farben in design/match.js, Anzeige und Menüs in js/ansicht/matchmenue.js.
// Zwischen zwei Rechenschritten (30 je Sekunde) wird weich übergeblendet, deshalb läuft es auch mit 60 oder 120 Bildern rund.
import { MATCH_BILD as B } from '../../design/match.js';
import { sieht, sturmRadius, kraftMax, RX, RY } from '../logik/match.js';

const F = B.farben, D = B.ding;
// Blickrichtung (Achtel, 0 = rechts, im Uhrzeigersinn) → [Reihe im Bogen, gespiegelt]
const REIHE = [[2, false], [1, false], [0, false], [1, true], [2, true], [3, true], [4, false], [3, false]];
const mal = (a, b, t) => a + (b - a) * t;
const eins = (v) => Math.min(1, Math.max(0, v));

export function matchBildEinrichten(leinwand, bilder, ruhig) {
  const c = leinwand.getContext('2d');
  let b = 0, h = 0, E = 1, dichte = 1; // Pixel; E = Pixel je Feld
  const kam = { x: 12, y: 12, da: false };
  let teilchen = [], zahlen = [], fig = [], ruck = 0;

  function messen(breite, hoehe) {
    dichte = Math.min(window.devicePixelRatio || 1, B.schaerfe);
    b = Math.round(breite * dichte); h = Math.round(hoehe * dichte);
    if (leinwand.width !== b || leinwand.height !== h) { leinwand.width = b; leinwand.height = h; }
    E = Math.sqrt(b * h / (B.sicht.breite * B.sicht.tiefe * B.schraeg));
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
  function kreis(x, y, r, farbe, rand, dick) {
    c.beginPath(); c.ellipse(X(x), Y(y), Math.max(0, r * E), Math.max(0, r * E * B.schraeg), 0, 0, Math.PI * 2);
    if (farbe) { c.fillStyle = farbe; c.fill(); }
    if (rand) { c.strokeStyle = rand; c.lineWidth = dick * E; c.stroke(); }
  }
  function text(s, sx, sy, gross, farbe, alpha = 1) {
    c.globalAlpha = alpha; c.font = `${Math.round(gross * E)}px "Lilita One", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.strokeStyle = F.kontur; c.lineWidth = gross * E * 0.26; c.strokeText(s, sx, sy); c.fillStyle = farbe; c.fillText(s, sx, sy); c.globalAlpha = 1;
  }

  function spritzen(x, y, hoch, farben, n, kraft, gross = 0.09) {
    if (!imBild(x, y)) return;
    for (let i = 0; i < (ruhig ? Math.ceil(n / 3) : n) && teilchen.length < B.hoechstensTeilchen; i++) {
      const a = Math.random() * Math.PI * 2, v = kraft * (0.4 + Math.random() * 0.8);
      teilchen.push({ x, y, h: hoch, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vh: 1.5 + Math.random() * 3, alt: 0, bis: 0.35 + Math.random() * 0.35, farbe: farben[i % farben.length], gross: gross * (0.6 + Math.random() * 0.8) });
    }
  }
  const zahl = (s, x, y, farbe, gross = 0.5, hoch = 2.1) => { if (zahlen.length < 24) zahlen.push({ s, x: x + (Math.random() - 0.5) * 0.5, y, farbe, gross, hoch, alt: 0 }); };

  // Neue Runde: alles auf Anfang
  function neu(z) {
    teilchen = []; zahlen = []; ruck = 0; kam.da = false;
    fig = z.p.map((p) => ({ weg: 0, blitz: 0, angriff: 0, kraft: p.kraft, plus: 0, x: p.x, y: p.y, um: 0, puls: Math.random() * 6 }));
  }

  // Ereignisse eines Rechenschritts in Effekte übersetzen
  function ereignis(e) {
    if (e.art === 'schuss') { fig[e.i].angriff = B.dauer.angriffMs; if (e.figur === 'paulus') spritzen(e.x, e.y, 1, F.holz, 2, 1.2, 0.06); } else if (e.art === 'treffer') {
      fig[e.i].blitz = B.dauer.blitzMs; if (e.i === 0 && !ruhig) ruck = 1;
      if (e.i === 0 || e.von === 0) zahl(String(Math.round(e.wucht)), e.x, e.y, e.i === 0 ? F.schaden : F.schadenDu);
      spritzen(e.x, e.y, 0.8, F.wasser.concat(F.holz).slice(0, 5), 7, 3);
    } else if (e.art === 'manna') { fig[e.i].plus = 1; spritzen(e.x, e.y, 0.4, F.funke, 8, 2, 0.07); if (e.i === 0) zahl('+1', e.x, e.y, F.manna, 0.62); } else if (e.art === 'ko') { spritzen(e.x, e.y, 0.5, [F.staub, F.funke[0]], 16, 3.4, 0.13); if (e.i === 0 && !ruhig) ruck = 1.6; } else if (e.art === 'abgefangen') spritzen(e.x, e.y, 0.8, e.was === 'zelt' ? F.holz : F.wasser, 6, 2.4);
    else if (e.art === 'spezial') spritzen(e.x, e.y, 0.3, e.was === 'zelt' ? [F.staub] : F.wasser, 14, 3.2, 0.12);
  }
  const konfetti = () => { const p = fig[0]; for (let i = 0; i < 4; i++) spritzen(p.x, p.y, 1.6 + i * 0.4, F.konfetti, 14, 5, 0.12); };

  // ---------- eine Figur ----------
  function figur(z, i, t, zeit) {
    const p = z.p[i], f = fig[i], m = B.figur, gross = m.gross * (1 + m.jeManna * p.manna) * (1 + 0.16 * f.plus);
    if (p.platz && p.platz !== 1) { // umgekippt: schläft und schnarcht
      bild(p.art + '-schlaf', f.x, f.y, { px: B.schlaf.px, mitte: B.schlaf.hoch, gross: m.gross * mal(1.25, 1, f.um), alpha: 0.35 + 0.65 * f.um });
      for (let k = 0; k < 2; k++) { const q = (zeit * 0.45 + k * 0.5 + i * 0.3) % 1; text('Z', X(f.x - 0.75 + q * 0.5), Y(f.y, 0.9 + q * 1.5), 0.26 + q * 0.22, F.schnarch, 1 - q); }
      return;
    }
    const [reihe, spiegeln] = REIHE[Math.round(p.blick / 32) & 7];
    const laeuft = p.lauf > 0 && !z.ende, spalte = f.angriff > 0 ? 7 : laeuft ? 1 + Math.floor((f.weg / m.schrittLaenge % 1) * 6) : 0;
    const atmen = laeuft || ruhig ? 1 : 1 + 0.018 * Math.sin(zeit * 3 + f.puls), jubel = z.ende && p.platz === 1 && !ruhig ? Math.abs(Math.sin(zeit * 7)) * 0.5 : 0;
    bild(p.art, f.x, f.y, { px: m.px, mitte: m.hoch, gross, spiegeln, hoch: jubel, teil: [spalte * m.b, reihe * m.h, m.b, m.h], lang: atmen * (f.angriff > 0 ? 1.04 : 1), blitz: f.blitz > 0 ? 0.65 * f.blitz / B.dauer.blitzMs : 0 });
  }
  function balken(z, i, namen) {
    const p = z.p[i], f = fig[i], voll = kraftMax(p, z.w), w = 1.55 * E, hh = 0.21 * E, sx = X(f.x), sy = Y(f.y, B.figur.balken * (1 + B.figur.jeManna * p.manna)), r = hh / 2, ich = i === 0;
    const rund = (x, y, ww, hoch) => { const q = Math.min(r, ww / 2); c.beginPath(); c.moveTo(x + q, y); c.arcTo(x + ww, y, x + ww, y + hoch, q); c.arcTo(x + ww, y + hoch, x, y + hoch, q); c.arcTo(x, y + hoch, x, y, q); c.arcTo(x, y, x + ww, y, q); c.closePath(); };
    c.lineWidth = 0.09 * E; c.strokeStyle = F.kontur; rund(sx - w / 2, sy, w, hh); c.stroke(); c.fillStyle = F.leer; c.fill();
    const an = eins(f.kraft / voll); if (an > 0.02) { rund(sx - w / 2, sy, w * an, hh); c.fillStyle = ich ? F.du : F.gegner; c.fill(); }
    if (ich) { // Vorrat an Angriffen
      const n = z.w.angriffe, l = 0.05 * E, ww = (w - l * (n - 1)) / n, y = sy + hh + 0.07 * E, hv = 0.11 * E;
      for (let k = 0; k < n; k++) {
        const x = sx - w / 2 + k * (ww + l), fuell = k < p.vorrat ? 1 : k === p.vorrat ? p.laden / (z.w.ladenSek * z.w.takt) : 0;
        c.fillStyle = F.kontur; c.fillRect(x - 0.03 * E, y - 0.03 * E, ww + 0.06 * E, hv + 0.06 * E);
        if (fuell) { c.globalAlpha = fuell === 1 ? 1 : 0.5; c.fillStyle = F.vorrat; c.fillRect(x, y, ww * fuell, hv); c.globalAlpha = 1; }
      }
    }
    text(namen[i], sx, sy - 0.24 * E, 0.34, ich ? F.du : F.schrift);
    if (p.manna) { const k = 0.42 * E, mb = bilder.manna; c.drawImage(mb, sx + w / 2 + 0.06 * E, sy - k * 0.28, k, k * mb.height / mb.width); text(String(p.manna), sx + w / 2 + 0.27 * E, sy + 0.34 * E, 0.3, F.manna); }
  }

  // Zielhilfe auf dem Boden, solange der rechte Daumen zieht. ziel = { richtung, spezial }
  function zielZeigen(z, ziel) {
    const p = z.p[0], a = z.w.figuren[p.art], f = fig[0], dx = RX[ziel.richtung], dy = RY[ziel.richtung];
    if (ziel.spezial) {
      const s = z.w.spezial[a.spezial], n = s.saeulen || 1, mx = f.x + dx * s.abstand, my = f.y + dy * s.abstand;
      for (let k = 0; k < n; k++) { const q = (k - (n - 1) / 2) * (s.luecke || 0); kreis(mx - dy * q, my + dx * q, s.radius, F.spezial, F.spezialRand, 0.05); }
      return;
    }
    const br = a.breit, ecke = (l, q) => [X(f.x + dx * l - dy * q), Y(f.y + dy * l + dx * q)];
    c.beginPath(); c.moveTo(...ecke(0.6, -br * 0.8)); c.lineTo(...ecke(a.weite, -br)); c.lineTo(...ecke(a.weite + br * 0.45, 0)); c.lineTo(...ecke(a.weite, br)); c.lineTo(...ecke(0.6, br * 0.8)); c.closePath();
    c.fillStyle = F.zielen; c.fill(); c.strokeStyle = F.zielenRand; c.lineWidth = 0.05 * E; c.stroke();
  }

  function sturmMalen(z, t, zeit) {
    const r = sturmRadius(z, z.t - 1 + t), sx = X(z.sturm.x), sy = Y(z.sturm.y), e = Math.max(b, h);
    if (r > 0 && Math.sqrt(e * e + e * e) < r * E * B.schraeg * 0.6) return; // Sturm noch weit draußen
    c.save();
    c.beginPath(); c.rect(0, 0, b, h); if (r > 0.05) c.ellipse(sx, sy, r * E, r * E * B.schraeg, 0, 0, Math.PI * 2, true);
    c.fillStyle = F.sturm; c.fill('evenodd'); c.clip('evenodd');
    c.strokeStyle = F.fetzen; c.lineWidth = 0.07 * E; c.lineCap = 'round'; c.beginPath();
    for (let i = 0; i < 16; i++) { // Windstreifen
      const v = 0.5 + (i * 7 % 10) / 12, x = ((i * 0.37 + (ruhig ? 0 : zeit * v)) % 1.3 - 0.15) * b, y = (i * 0.618 % 1) * h, l = (0.6 + (i % 4) * 0.35) * E;
      c.moveTo(x, y); c.quadraticCurveTo(x + l * 0.5, y - 0.12 * E, x + l, y);
    }
    c.stroke(); c.restore();
    if (r <= 0.05) return;
    const n = Math.min(120, Math.max(8, Math.ceil(2 * Math.PI * r / B.wolkenAbstand))), dreh = ruhig ? 0 : zeit * 0.08;
    const w = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + dreh, x = z.sturm.x + Math.cos(a) * (r + 0.75), y = z.sturm.y + Math.sin(a) * (r + 0.75); if (imBild(x, y, 1.5)) w.push([y, x, i]); }
    w.sort((p, q) => p[0] - q[0]);
    for (const [y, x, i] of w) bild('sturm' + (i & 1), x, y, { mitte: D.sturm.hoch, gross: 0.82 + (i % 3) * 0.1 + (ruhig ? 0 : 0.05 * Math.sin(zeit * 2.4 + i * 1.7)), spiegeln: i % 4 > 1 });
  }

  // z = Runde, alt = Stand davor (für weiche Übergänge), t = Anteil zwischen beiden 0…1, dt in s, ziel = null | { richtung, spezial }
  function zeichnen(z, alt, t, dt, zeit, ziel, namen) {
    const ms = dt * 1000, w = z.w;
    z.p.forEach((p, i) => {
      const f = fig[i], a = alt.p[i] || p, x = mal(a.x, p.x, t), y = mal(a.y, p.y, t);
      f.weg += Math.sqrt((x - f.x) * (x - f.x) + (y - f.y) * (y - f.y)); f.x = x; f.y = y;
      f.kraft += (p.kraft - f.kraft) * Math.min(1, dt * 14); f.blitz = Math.max(0, f.blitz - ms); f.angriff = Math.max(0, f.angriff - ms); f.plus = Math.max(0, f.plus - dt * 5);
      if (p.platz > 1) f.um = Math.min(1, f.um + dt * 5);
    });
    // Kamera folgt dir weich und bleibt in der Karte
    const hb = b / E / 2, ht = h / E / B.schraeg / 2, rand = B.kamera.rand, klemmen = (v, halb) => (2 * halb >= w.feld + 2 * rand ? w.feld / 2 : Math.min(w.feld + rand - halb, Math.max(halb - rand, v)));
    const zx = klemmen(fig[0].x, hb), zy = klemmen(fig[0].y, ht), q = kam.da ? 1 - Math.pow(1 - B.kamera.weich, dt * 60) : 1;
    kam.x += (zx - kam.x) * q; kam.y += (zy - kam.y) * q; kam.da = true;
    ruck = Math.max(0, ruck - dt * 5);

    c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.fillStyle = F.grund; c.fillRect(0, 0, b, h);
    if (ruck > 0) c.translate(Math.sin(zeit * 90) * ruck * B.kamera.ruck * dichte, Math.cos(zeit * 77) * ruck * B.kamera.ruck * 0.6 * dichte);
    const bb = B.boden.breite * E, bh = bb * bilder.boden.height / bilder.boden.width;
    c.drawImage(bilder.boden, X(w.feld / 2) - bb / 2, Y(w.feld / 2) - bh / 2, bb, bh);

    // am Boden: Schatten, Farbringe, Landeplätze, Zielhilfe
    for (const [x, y, r] of w.felsen) kreis(x + 0.25, y + 0.12, r * 1.1, F.schatten);
    for (const [x, y, r] of w.buesche) kreis(x + 0.2, y + 0.1, r * 0.98, F.schatten);
    for (const m of z.manna) {
      const rest = Math.max(0, (m.ab - z.t - t) / (w.manna.fallSek * w.takt));
      kreis(m.x, m.y, 0.36 * (1 - rest * 0.6), F.schatten);
      if (rest > 0) kreis(m.x, m.y, 0.45 + rest * 0.5, null, F.mannaZiel, 0.05);
    }
    const sichtbar = z.p.map((p, i) => i === 0 || sieht(z, 0, i));
    z.p.forEach((p, i) => {
      if (!sichtbar[i]) return;
      const f = fig[i];
      kreis(f.x + 0.08, f.y + 0.04, 0.52, F.schatten);
      if (!p.platz) { const farbe = i === 0 ? F.du : F.gegner; c.globalAlpha = 0.28; kreis(f.x, f.y, 0.68, farbe); c.globalAlpha = 1; kreis(f.x, f.y, 0.68, null, farbe, 0.075); }
      if (i === 0 && !p.platz && p.spezial >= w.spezial.treffer) { c.globalAlpha = 0.5 + 0.4 * Math.sin(zeit * 6); kreis(f.x, f.y, 0.84, null, F.spezialRand, 0.07); c.globalAlpha = 1; }
    });
    if (ziel && !z.p[0].platz) zielZeigen(z, ziel);

    // alles, was steht, von hinten nach vorne
    const dinge = [], ich = fig[0];
    w.felsen.forEach(([x, y, r], i) => { if (imBild(x, y)) dinge.push([y, () => bild('fels' + (i & 1), x, y, { mitte: D.fels.hoch, gross: r / D.fels.radius, spiegeln: i % 4 > 1 })]); });
    w.buesche.forEach(([x, y, r], i) => {
      if (!imBild(x, y)) return;
      const drin = !z.p[0].platz && (ich.x - x) * (ich.x - x) + (ich.y - y) * (ich.y - y) < r * r;
      dinge.push([y + 0.55, () => bild('busch' + (i & 1), x, y, { mitte: D.busch.hoch, gross: r / D.busch.radius * 1.12, spiegeln: i % 4 > 1, alpha: drin ? 0.55 : 1, lang: ruhig ? 1 : 1 + 0.02 * Math.sin(zeit * 1.6 + i * 2) })]);
    });
    B.palmen.forEach(([x, y, g, s]) => { if (imBild(x, y, 5)) dinge.push([y, () => { kreis(x + 0.4, y + 0.15, 0.6 * g, F.schatten); bild('palme', x, y, { mitte: D.palme.hoch, gross: g, spiegeln: s, drehen: ruhig ? 0 : 0.012 * Math.sin(zeit * 1.1 + x) }); }]); });
    for (const m of z.manna) {
      if (!imBild(m.x, m.y, 5)) continue;
      const rest = Math.max(0, (m.ab - z.t - t) / (w.manna.fallSek * w.takt));
      dinge.push([m.y, () => bild('manna', m.x, m.y, { mitte: D.manna.hoch, hoch: rest * B.mannaHoehe + (rest || ruhig ? 0 : 0.05 + 0.05 * Math.sin(zeit * 4 + m.id)), gross: rest ? 1.05 : 0.95 })]);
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
        dinge.push([y, () => bild('welle', x, y, { mitte: m.hoch, teil: [reihe * m.b, 0, m.b, m.h], spiegeln, gross: 0.55 + 0.35 * da, alpha: Math.min(1, 0.35 + (w.figuren.mose.weite - g.weg) * 1.2) })]);
        if (!ruhig && Math.random() < dt * 20) spritzen(x, y, 0.3, F.wasser, 1, 1.4, 0.06);
      } else dinge.push([y, () => { kreis(x, y + 0.05, 0.22, F.schatten); bild('hering', x, y, { hoch: B.flughoehe, gross: 1.05, drehen: Math.atan2(RY[g.q] * B.schraeg, RX[g.q]) }); }]);
    }
    z.p.forEach((p, i) => { if (sichtbar[i]) dinge.push([fig[i].y + (p.platz > 1 ? -0.3 : 0), () => figur(z, i, t, zeit)]); });
    dinge.sort((p, r) => p[0] - r[0]);
    for (const [, malen] of dinge) malen();

    teilchen = teilchen.filter((p) => {
      p.alt += dt; if (p.alt >= p.bis) return false;
      p.x += p.vx * dt; p.y += p.vy * dt; p.h = Math.max(0, p.h + p.vh * dt); p.vh -= 11 * dt;
      c.globalAlpha = 1 - (p.alt / p.bis) * (p.alt / p.bis); c.fillStyle = p.farbe; c.beginPath(); c.arc(X(p.x), Y(p.y, p.h), p.gross * E, 0, Math.PI * 2); c.fill();
      return true;
    });
    c.globalAlpha = 1;
    sturmMalen(z, t, zeit);
    z.p.forEach((p, i) => { if (!p.platz && sichtbar[i]) balken(z, i, namen); });
    zahlen = zahlen.filter((n) => {
      n.alt += ms / B.dauer.zahlMs; if (n.alt >= 1) return false;
      text(n.s, X(n.x), Y(n.y, n.hoch + n.alt * 1.1), n.gross * (n.alt < 0.15 ? 0.7 + n.alt * 3 : 1.15 - n.alt * 0.2), n.farbe, n.alt > 0.6 ? (1 - n.alt) / 0.4 : 1);
      return true;
    });
  }
  const aufraeumen = () => { leinwand.width = 0; leinwand.height = 0; }; // gibt den Grafikspeicher frei (iPhone)
  return { messen, neu, ereignis, zeichnen, konfetti, aufraeumen };
}
