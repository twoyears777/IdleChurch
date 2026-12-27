// ANSICHT: Match-Spiel in der Wüste (ab 1.26.0) – zeichnet eine Runde. Rechnet nichts am Spielstand:
// Regeln in js/logik/match.js, Maße/Farben in design/match.js, Anzeige und Menüs in js/ansicht/matchmenue.js.
// Zwischen zwei Rechenschritten (30 je Sekunde) wird weich übergeblendet, deshalb läuft es auch mit 60 oder 120 Bildern rund.
// Gezeichnet wird mit js/ansicht/matchgl.js (Grafikchip). Mose, Paulus und die Welle sind echte 3D-Modelle, die sich stufenlos drehen und bewegen.
import { TEXTE } from '../inhalte/texte.js';
import { MATCH_BILD as B } from '../../design/match.js';
import { glEinrichten } from './matchgl.js';
import { sieht, sturmRadius, groesse, reichweite, spezialOrte, zielGegner, schussZiel, trifftBis, RX, RY } from '../logik/match.js';

const F = B.farben, D = B.ding, T = TEXTE.match, rund = Math.PI * 2;
const mal = (a, b, t) => a + (b - a) * t;
const eins = (v) => Math.min(1, Math.max(0, v));
const weich = (rate, dt) => 1 - Math.exp(-rate * dt); // Anteil des Wegs in dieser Zeit, bei jeder Bildrate gleich schnell
const drehung = (richtung) => Math.PI / 2 - richtung / 256 * rund; // Richtung im Spiel (0 = rechts, 64 = unten) → Drehung des Modells
const kurz = (w) => w - rund * Math.round(w / rund); // kürzester Weg herum

export function matchBildEinrichten(leinwand, bilder, netze, ruhig, beiVerlust) {
  const g = glEinrichten(leinwand, bilder, netze, beiVerlust);
  let b = 0, h = 0, E = 1, E1 = 1, dichte = 1; // Pixel; E = Pixel je Feld, E1 = ohne Zurückgehen der Kamera
  const kam = { x: 12, y: 12, auf: 1, da: false };
  let teilchen = [], kruemel = [], knalle = [], zahlen = [], fig = [], ruck = 0, wx = 0, wy = 0, visier = null, streifen = null; // wx/wy = Wackeln des Bilds

  function messen(breite, hoehe) {
    dichte = Math.min(window.devicePixelRatio || 1, B.schaerfe);
    b = Math.round(breite * dichte); h = Math.round(hoehe * dichte);
    g.messen(b, h);
    E1 = E = Math.sqrt(b * h / (B.sicht.breite * B.sicht.tiefe * B.schraeg));
    kam.da = false;
  }
  const X = (x) => (x - kam.x) * E + b / 2 + wx;
  const Y = (y, hoch = 0) => (y - kam.y) * E * B.schraeg + h / 2 - hoch * E * B.hoehe + wy;
  const imBild = (x, y, rand = 3) => { const sx = X(x), sy = Y(y); return sx > -rand * E && sx < b + rand * E && sy > -rand * E && sy < h + rand * E; };

  // Bild so setzen, dass sein Bodenpunkt auf (x, y) steht. o = { gross, spiegeln, alpha, hoch, lang, drehen, px, mitte }
  function bild(name, x, y, o = {}) {
    const i = bilder[name], k = E / (o.px || D.px) * (o.gross ?? 1), hh = i.height * k * (o.lang || 1);
    g.bild(name, X(x), Y(y, o.hoch || 0), i.width * k, hh, { oben: -hh / 2 - (o.mitte || 0) * B.hoehe * E * (o.gross ?? 1) * (o.lang || 1), drehen: o.drehen, spiegeln: o.spiegeln, alpha: o.alpha });
  }
  // Scheibe am Boden und Ring am Boden (dick = Strichstärke), beide in Feldern
  const scheibe = (x, y, r, farbe, alpha) => g.ring(X(x), Y(y), Math.max(0, r * E), Math.max(0, r * E * B.schraeg), 0, 0, farbe, alpha);
  const ring = (x, y, r, farbe, dick, alpha, von, bis) => { const d = dick * E / 2, rx = r * E, ry = rx * B.schraeg; g.ring(X(x), Y(y), rx + d, ry + d, Math.max(0.01, rx - d), Math.max(0.01, ry - d), farbe, alpha, von, bis); };
  const text = (s, sx, sy, gross, farbe, alpha) => g.text(s, sx, sy, gross * E, farbe, F.kontur, alpha);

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
    teilchen = []; kruemel = []; knalle = []; zahlen = []; ruck = 0; kam.da = false; visier = null; streifen = null;
    kam.auf = 1;
    fig = z.p.map((p) => ({ // unten/oben = Drehung der Beine/des Oberkörpers, gang = läuft 0…1, takt = Stelle im Schritt, wurf = Zeit seit dem Schuss, bereit = holt aus 0…1
      blitz: 0, wurf: 1e6, bereit: 0, gang: 0, takt: Math.random() * rund, unten: drehung(p.blick), oben: drehung(p.blick), ziel: 0, gr: groesse(p, z.w), plus: 0, durch: 1, x: p.x, y: p.y, um: 0, puls: Math.random() * 6,
    }));
  }

  // Ereignisse eines Rechenschritts in Effekte übersetzen
  function ereignis(e) {
    const f = fig[e.i], ich = e.i === 0;
    if (e.art === 'schuss') { f.wurf = 0; f.ziel = drehung(e.ziel); if (e.figur === 'paulus') spritzen(e.x, e.y, f.gr, F.holz, 2, 1.2, 0.06); } else if (e.art === 'treffer') {
      f.blitz = B.dauer.blitzMs; if (ich && !ruhig) ruck = 1;
      if (e.weg && (ich || e.von === 0)) zahl(T.minus(e.weg), neben(e.x, f), e.y, ich ? F.schaden : F.schadenDu, 0.6, 1.1 * f.gr);
      spritzen(e.x, e.y, 0.9 * f.gr, F.funke, 5 + Math.min(8, e.weg), 3 + f.gr); zerfallen(e, f);
    } else if (e.art === 'geschuetzt' || e.art === 'abgefangen') spritzen(e.x, e.y, 0.8, e.was === 'saeule' || e.was === 'wasserwand' ? F.wasser : F.holz, 6, 2.4);
    else if (e.art === 'manna') { f.plus = 1; spritzen(e.x, e.y, 0.4, F.funke, 5, 2, 0.07); if (ich) plusZahl(e, f); } else if (e.art === 'weht') { spritzen(e.x, e.y, 0.6, [F.staub], 5, 2.4, 0.1); if (ich) zahl(T.minus(1), neben(e.x, f), e.y, F.schaden, 0.6, 1.1 * f.gr); } else if (e.art === 'verweht') spritzen(e.x, e.y, 0.1, [F.staub], 3, 1.6, 0.08);
    else if (e.art === 'ko') { // erledigt: Knall und weg (Wunsch Lukas 27.12.2026: wie in anderen Spielen)
      knalle.push({ x: e.x, y: e.y, alt: 0, dreh: Math.random() }); spritzen(e.x, e.y, 0.7, [...F.funke, F.staub, F.schrift], 34, 6, 0.16);
      if (!ruhig && (ich || e.von === 0)) ruck = ich ? 1.8 : 1;
    } else if (e.art === 'spezial') { f.wurf = 0; f.ziel = drehung(e.ziel); spritzen(e.x, e.y, 0.3, e.was === 'zelt' ? [F.staub] : F.wasser, 14, 3.2, 0.12); }
  }
  const konfetti = () => { const p = fig[0]; if (!ruhig) for (let i = 0; i < 4; i++) spritzen(p.x, p.y, 1.6 + i * 0.4, F.konfetti, 14, 5, 0.12); };

  // Knall beim Erledigen: Zackenstern in der Luft, Druckwelle am Boden
  function knallMalen(k) {
    const n = B.knall, a = k.alt, stern = eins(a / n.sternBis), auf = eins(stern / 0.4), zu = eins((stern - 0.4) / 0.6), r = n.stern * (0.45 + 0.55 * Math.sqrt(auf)) * (1 - zu * zu) * E; // springt auf, schrumpft weg
    ring(k.x, k.y, n.welle * Math.sqrt(a), F.schrift, 0.22 * (1 - a) + 0.02, 1 - a);
    if (stern < 1) for (const [teil, farbe] of [[1, F.kontur], [0.88, F.funke[1]], [0.55, F.schrift]]) {
      const mx = X(k.x), my = Y(k.y, 0.7), punkte = [[mx, my]];
      for (let i = 0; i <= n.zacken * 2; i++) { const w = (i / n.zacken + k.dreh) * Math.PI, l = r * teil * (i % 2 ? 0.56 : 1); punkte.push([mx + Math.cos(w) * l, my + Math.sin(w) * l]); }
      g.vieleck(punkte, farbe);
    }
  }

  // ---------- eine Figur ----------
  // Haltung fortschreiben: Die Beine drehen sich in die Laufrichtung, der Oberkörper dahin, wohin gezielt wird. ziel = Drehung beim Zielen von Hand oder null
  function bewegen(z, i, weg, dt, ziel) {
    const p = z.p[i], f = fig[i], m = B.figur, laeuft = p.lauf > 0 && !p.platz && !z.ende;
    f.wurf += dt * 1000; f.gang += ((laeuft ? 0.45 + 0.55 * p.lauf / 7 : 0) - f.gang) * weich(m.gangRate, dt);
    const lauf = drehung(p.blick), wirft = f.wurf < m.zielHaltenMs, schau = ziel !== null ? ziel : wirft ? f.ziel : lauf;
    let beine = lauf, vor = 1;
    if (laeuft && Math.abs(kurz(schau - lauf)) > m.rueckwaertsAb) { beine = lauf + Math.PI; vor = -1; } // schießt nach hinten: läuft rückwärts, statt sich zu verknoten
    const ab = kurz(schau - beine); if (Math.abs(ab) > m.verdreht) beine = schau - Math.sign(ab) * m.verdreht;
    f.unten += kurz(beine - f.unten) * weich(m.drehRate, dt); f.oben += kurz(schau - f.oben) * weich(wirft || ziel !== null ? m.zielRate : m.drehRate, dt);
    f.bereit += ((ziel !== null ? 1 : 0) - f.bereit) * weich(m.gangRate, dt);
    f.takt = (f.takt + vor * weg / (m.schritt * f.gr) * rund) % rund;
  }
  // Wurf: Arm schnellt hoch, schlägt nach vorne durch und kommt zurück. t = Anteil der Zeit → Winkel (minus = oben)
  const wurfArm = (t) => { const m = B.figur; if (t >= 1) return 0; return t < 0.12 ? m.ausholen * t / 0.12 : t < 0.45 ? mal(m.ausholen, m.durchschlag, (t - 0.12) / 0.33) : mal(m.durchschlag, 0, (t - 0.45) / 0.55); };
  function figur(z, i, zeit) {
    const p = z.p[i], f = fig[i], m = B.figur, weg = p.platz > 1 ? f.um : 0, s = Math.sin(f.takt), c = Math.cos(f.takt), a = f.gang, still = ruhig ? 0 : 1;
    const t = f.wurf / B.dauer.angriffMs, arm = t < 1 ? wurfArm(t) : m.ausholen * m.bereit * f.bereit + 0.16 * s * a, waffe = p.art !== 'paulus' || t < 0 ? 1 : eins((t - 0.75) / 0.5); // der Hering fliegt weg, dann hat er den nächsten in der Hand
    const jubel = z.ende && p.platz === 1 && still ? Math.abs(Math.sin(zeit * 7)) * 0.5 : 0, hebt = 0.045 * Math.abs(s) * a * still;
    const geschuetzt = !p.platz && z.t < p.schutz; // letztes Manna weg: blinkt, solange ihn nichts treffen kann
    const k = E * m.gross * f.gr * (1 + 0.1 * f.plus + B.knall.auf * weg); // erledigt: bläht sich weiß auf und ist weg
    g.netz(p.art, {
      x: X(f.x), y: Y(f.y, jubel) - hebt * k, k, lang: 1 + 0.018 * Math.sin(zeit * 3 + f.puls) * (1 - a) * still, unten: f.unten, oben: f.oben,
      fuss: [-m.fussWeit * c * a, m.fussHoch * Math.max(0, s) * a, m.fussWeit * c * a, m.fussHoch * Math.max(0, -s) * a],
      arm: [arm, t < 0.5 ? 0.1 * Math.sin(Math.PI * eins(t * 2)) : 0, 0, waffe], armLinks: -0.22 * s * a, griff: m.griff, wank: 0.05 * s * a * still, vor: 0.10 * a * still, kopf: 0.03 * Math.cos(f.takt * 2) * a * still,
      alpha: f.durch * (geschuetzt ? (ruhig || Math.sin(zeit * 28) > 0 ? 0.55 : 0.9) : 1), weiss: weg ? 0.9 : f.blitz > 0 ? 0.65 * f.blitz / B.dauer.blitzMs : 0,
    });
  }
  // Statt Lebensbalken: die Mannazahl über dem Kopf, sie wächst mit. Bei dir steht „Du“ davor.
  function schild(z, i, du, zeit) {
    const p = z.p[i], f = fig[i], gr = B.zahl.gross + B.zahl.je * f.gr, leer = !p.manna, farbe = leer ? F.gefahr : i ? F.schrift : F.du;
    const gross = gr * (leer && !ruhig ? 1.15 + 0.15 * Math.sin(zeit * 9) : 1) * (1 + 0.2 * f.plus), n = String(p.manna), sy = Math.max(gross * E * 0.7, Y(f.y) - B.figur.kopf * B.figur.gross * f.gr * E - gross * 0.35 * E);
    const breit = (s) => g.breiteVon(s, gross * E, F.kontur);
    const mb = bilder.manna, mw = gross * B.zahl.bild * E * 1.25, mh = mw * mb.height / mb.width, luft = 0.1 * E, bn = breit(n), bd = i ? 0 : breit(du) + luft;
    let x = X(f.x) - (bd + mw + luft * 0.4 + bn) / 2;
    if (!i) { text(du, x + (bd - luft) / 2, sy, gross, farbe); x += bd; }
    g.bild('manna', x + mw / 2, sy, mw, mh); text(n, x + mw + luft * 0.4 + bn / 2, sy, gross, farbe);
  }
  // Dein Kreis am Boden zeigt vorne deine drei Angriffe (statt eines Balkens)
  function deinKreis(z, zeit) {
    const p = z.p[0], f = fig[0], n = z.w.angriffe, rad = 0.72 * f.gr + 0.08, dick = 0.1 + 0.03 * f.gr, stueck = Math.PI * 1.1 / n;
    scheibe(f.x, f.y, rad, F.du, 0.25); ring(f.x, f.y, rad, F.leer, dick * 0.55);
    for (let k = 0; k < n; k++) { // von links nach rechts, vorne unten
      const von = Math.PI * 1.05 - (k + 1) * stueck + 0.06, bis = Math.PI * 1.05 - k * stueck - 0.06, voll = k < p.vorrat ? 1 : k === p.vorrat ? p.laden / (z.w.ladenSek * z.w.takt) : 0;
      ring(f.x, f.y, rad, F.leer, dick, 1, von, bis); if (voll) ring(f.x, f.y, rad, F.du, dick, voll === 1 ? 1 : 0.55, bis - (bis - von) * voll, bis);
    }
    if (p.spezial >= z.w.spezial.treffer) ring(f.x, f.y, rad + 0.17, F.spezialRand, 0.07, ruhig ? 0.8 : 0.5 + 0.4 * Math.sin(zeit * 6));
  }

  // Visier unter dem Gegner, den dein Schuss gerade nimmt (Wunsch Lukas 27.12.2026: „wo sehe ich wo mein autozielen aktuell hingeht?“).
  // Blass = er steht noch zu weit weg. Wechselt das Ziel, rutscht der Ring hinüber.
  function visierZeigen(z, wer, dt, zeit) {
    if (wer < 0) { if (visier) { visier.da -= dt * 7; if (visier.da <= 0) visier = null; } } else {
      const f = fig[wer];
      if (!visier) visier = { wer, da: 0, dx: 0, dy: 0, gr: f.gr, nah: 0 };
      if (visier.wer !== wer) { visier.dx += fig[visier.wer].x - f.x; visier.dy += fig[visier.wer].y - f.y; visier.wer = wer; }
      visier.da = Math.min(1, visier.da + dt * 9); visier.nah += ((trifftBis(z, 0, wer) ? 1 : 0) - visier.nah) * weich(14, dt);
    }
    if (!visier) return;
    const v = visier, f = fig[v.wer], q = 1 - weich(16, dt); v.dx *= q; v.dy *= q; v.gr += (f.gr - v.gr) * weich(14, dt);
    const x = f.x + v.dx, y = f.y + v.dy, rad = (0.74 * v.gr + 0.16) * (1.25 - 0.25 * v.da), dreh = ruhig ? 0 : zeit * 1.1, alpha = v.da * mal(0.4, 1, v.nah);
    for (let k = 0; k < 4; k++) { const von = dreh + k * Math.PI / 2, bis = von + 1.05; ring(x, y, rad, F.kontur, 0.2, alpha * 0.55, von - 0.03, bis + 0.03); ring(x, y, rad, F.visier, 0.11, alpha, von, bis); }
  }
  // Zielstreifen auf dem Boden, solange der rechte Daumen zieht. Er zeigt, wohin der Schuss wirklich fliegt (samt Zielhilfe). ziel = { richtung, spezial }
  function zielZeigen(z, ziel, dt) {
    const p = z.p[0], a = z.w.figuren[p.art], f = fig[0];
    if (ziel.spezial) { for (const [x, y] of spezialOrte(z, 0, ziel.richtung)) { const r = z.w.spezial[a.spezial].radius; scheibe(x, y, r, F.spezial); ring(x, y, r, F.spezialRand, 0.05); } return; }
    const soll = ziel.wirklich / 256 * rund; streifen = streifen === null ? soll : streifen + kurz(soll - streifen) * weich(30, dt);
    const dx = Math.cos(streifen), dy = Math.sin(streifen), br = a.breit * f.gr, weite = reichweite(p, z.w, f.gr), ecke = (l, q) => [X(f.x + dx * l - dy * q), Y(f.y + dy * l + dx * q)];
    const form = [ecke(0.6 * f.gr, -br * 0.8), ecke(weite, -br), ecke(weite + br * 0.45, 0), ecke(weite, br), ecke(0.6 * f.gr, br * 0.8)];
    g.vieleck(form, F.zielen); g.zug(form, 0.05 * E, F.zielenRand, true);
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
    const mx = X(z.sturm.x), my = Y(z.sturm.y), rx = Math.max(0, r * E), ry = rx * B.schraeg, weit = 2 * (b + h) + Math.abs(mx) + Math.abs(my);
    g.ring(mx, my, weit, weit, r > 0.05 ? rx : 0, r > 0.05 ? ry : 0, F.sturm);
    for (let i = 0; i < 16; i++) { // Windstreifen, nur draußen: am Rand des Sturms blenden sie aus
      const v = 0.5 + (i * 7 % 10) / 12, x = ((i * 0.37 + (ruhig ? 0 : zeit * v)) % 1.3 - 0.15) * b, y = (i * 0.618 % 1) * h, l = (0.6 + (i % 4) * 0.35) * E, punkte = [], alphas = [];
      for (let k = 0; k <= 8; k++) {
        const t = k / 8, px = x + l * t, py = y - 0.24 * E * t * (1 - t), d = Math.hypot((px - mx) / (rx + 1), (py - my) / (ry + 1)) - 1;
        punkte.push([px, py]); alphas.push(eins(d * rx / E * 2.5) * eins(Math.min(t, 1 - t) * 5));
      }
      if (alphas.some((q) => q > 0)) g.zug(punkte, 0.07 * E, F.fetzen, false, alphas);
    }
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
    const ms = dt * 1000, w = z.w, sichtbar = z.p.map((p, i) => i === 0 || sieht(z, 0, i)), lebe = !z.p[0].platz && !z.ende;
    let wer = -1; // Gegner, den der Schuss gerade nimmt
    if (lebe && ziel && !ziel.spezial) { const s = schussZiel(z, 0, 1, ziel.richtung); wer = s.wer; ziel.wirklich = s.ziel; } else if (lebe && !ziel && z.t > w.ruheSek * w.takt) wer = zielGegner(z, 0);
    if (!ziel || ziel.spezial) streifen = null;
    z.p.forEach((p, i) => {
      const f = fig[i], a = alt.p[i] || p, x = mal(a.x, p.x, t), y = mal(a.y, p.y, t);
      const weg = Math.sqrt((x - f.x) * (x - f.x) + (y - f.y) * (y - f.y)); f.x = x; f.y = y;
      bewegen(z, i, weg, dt, !i && lebe && ziel ? drehung(ziel.wirklich ?? ziel.richtung) : null);
      f.gr += (groesse(p, w) - f.gr) * weich(9, dt); f.blitz = Math.max(0, f.blitz - ms); f.plus = Math.max(0, f.plus - dt * 5);
      if (p.platz > 1) f.um = Math.min(1, f.um + ms / B.dauer.erledigtMs);
    });
    z.p.forEach((p, i) => { fig[i].durch += ((!p.platz && verdeckt(z, sichtbar, i) ? B.figur.durch : 1) - fig[i].durch) * weich(10, dt); });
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

    g.anfang(F.grund);
    wx = ruck > 0 ? Math.sin(zeit * 90) * ruck * B.kamera.ruck * dichte : 0; wy = ruck > 0 ? Math.cos(zeit * 77) * ruck * B.kamera.ruck * 0.6 * dichte : 0;
    const bb = B.boden.breite * E;
    g.bild('boden', X(w.feld / 2), Y(w.feld / 2), bb, bb * bilder.boden.height / bilder.boden.width);

    // am Boden: Schatten, dein Kreis, Landeplätze, Zielhilfe
    for (const [x, y, r] of w.felsen) scheibe(x + 0.25, y + 0.12, r * 1.1, F.schatten);
    for (const [x, y, r] of w.buesche) scheibe(x + 0.2, y + 0.1, r * 0.98, F.schatten);
    for (const m of z.manna) {
      const o = mannaOrt(m, z, t);
      if (!imBild(o.x, o.y)) continue;
      scheibe(o.x, o.y, 0.36 * (1 - o.rest * 0.6), F.schatten);
      if (o.rest > 0 && m.ox === null) ring(m.x, m.y, 0.45 + o.rest * 0.5, F.mannaZiel, 0.05);
    }
    if (!z.p[0].platz) deinKreis(z, zeit);
    fig.forEach((f, i) => { if (sichtbar[i] && f.um < 1) scheibe(f.x + 0.1 * f.gr, f.y + 0.04, 0.6 * f.gr, F.schatten); });
    visierZeigen(z, wer, dt, zeit);
    if (ziel && lebe) zielZeigen(z, ziel, dt);

    // Was im Sturm steht, kommt zuerst und verschwindet im Staub. Alles andere danach, von hinten nach vorne, samt den Wolken am Rand.
    const dinge = [], imStaub = [], ich = fig[0], hin = (x, y) => ((x - z.sturm.x) * (x - z.sturm.x) + (y - z.sturm.y) * (y - z.sturm.y) > (sr + 0.6) * (sr + 0.6) ? imStaub : dinge);
    w.felsen.forEach(([x, y, r], i) => { if (imBild(x, y)) hin(x, y).push([y, () => bild('fels' + (i & 1), x, y, { mitte: D.fels.hoch, gross: r / D.fels.radius, spiegeln: i % 4 > 1 })]); });
    w.buesche.forEach(([x, y, r], i) => {
      if (!imBild(x, y)) return;
      const drin = !z.p[0].platz && (ich.x - x) * (ich.x - x) + (ich.y - y) * (ich.y - y) < r * r;
      hin(x, y).push([y + 0.55, () => bild('busch' + (i & 1), x, y, { mitte: D.busch.hoch, gross: r / D.busch.radius * 1.12, spiegeln: i % 4 > 1, alpha: drin ? 0.55 : 1, lang: ruhig ? 1 : 1 + 0.02 * Math.sin(zeit * 1.6 + i * 2) })]);
    });
    B.palmen.forEach(([x, y, gr, s]) => { if (imBild(x, y, 5)) hin(x, y).push([y, () => { scheibe(x + 0.4, y + 0.15, 0.6 * gr, F.schatten); bild('palme', x, y, { mitte: D.palme.hoch, gross: gr, spiegeln: s, drehen: ruhig ? 0 : 0.012 * Math.sin(zeit * 1.1 + x) }); }]); });
    for (const m of z.manna) {
      const o = mannaOrt(m, z, t);
      if (!imBild(o.x, o.y, 5)) continue;
      dinge.push([o.y, () => bild('manna', o.x, o.y, { mitte: D.manna.hoch, hoch: o.hoch + (o.rest || ruhig ? 0 : 0.05 + 0.05 * Math.sin(zeit * 4 + m.id)), gross: o.rest ? 1.05 : 0.95, drehen: o.rest && m.ox !== null && !ruhig ? o.rest * 5 * (m.id % 2 ? 1 : -1) : 0 })]);
    }
    for (const k of z.bauten) {
      const auf = eins((z.t + t - k.seit) / 5), zu = eins((k.bis - z.t) / 8), gr = (auf < 1 ? auf * (1 + 0.35 * (1 - auf)) : 1) * (0.4 + 0.6 * zu);
      const zelt = k.art === 'zelt', m = zelt ? D.zelt : D.saeule;
      dinge.push([k.y, () => { scheibe(k.x + 0.15, k.y + 0.08, k.r * 1.05 * gr, F.schatten); bild(zelt ? 'zelt' : 'saeule', k.x, k.y, { mitte: m.hoch, gross: k.r / m.radius * gr, lang: zelt || ruhig ? 1 : 1 + 0.05 * Math.sin(zeit * 9 + k.id) }); }]);
    }
    for (const o of z.g) {
      const a = alt.g.get(o.id), x = a ? mal(a.x, o.x, t) : o.x, y = a ? mal(a.y, o.y, t) : o.y;
      if (!imBild(x, y)) continue;
      if (o.art === 'mose') {
        const da = eins((z.t + t - o.seit) / 4);
        dinge.push([y, () => g.netz('welle', { x: X(x), y: Y(y), k: E * (0.55 + 0.35 * da) * o.gross, unten: drehung(o.q), alpha: Math.min(1, 0.35 + (o.weite - o.weg) * 1.2) })]);
        if (!ruhig && Math.random() < dt * 20) spritzen(x, y, 0.3, F.wasser, 1, 1.4, 0.06);
      } else dinge.push([y, () => { scheibe(x, y + 0.05, 0.22 * o.gross, F.schatten); bild('hering', x, y, { px: D.hering.px, hoch: B.flughoehe * o.gross, gross: 0.35 + 0.7 * o.gross, drehen: Math.atan2(RY[o.q] * B.schraeg, RX[o.q]) }); }]);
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
      g.ring(X(p.x), Y(p.y, p.h), p.gross * E, p.gross * E, 0, 0, p.farbe, 1 - (p.alt / p.bis) * (p.alt / p.bis));
      return true;
    });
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
    g.fertig();
  }
  return { messen, neu, ereignis, zeichnen, konfetti, unterKnopf, aufraeumen: g.aufraeumen };
}
