// ANSICHT: Match-Spiel in der Wüste (ab 1.26.0) – zeichnet eine Runde. Rechnet nichts am Spielstand:
// Regeln in js/logik/match.js, Maße/Farben in design/match.js, Anzeige und Menüs in js/ansicht/matchmenue.js.
// Zwischen zwei Rechenschritten (30 je Sekunde) wird weich übergeblendet, deshalb läuft es auch mit 60 oder 120 Bildern rund.
// Gezeichnet wird mit js/ansicht/matchgl.js (Grafikchip). Die Figuren und die Welle sind echte 3D-Modelle, die sich stufenlos drehen und bewegen.
import { MATCH_BILD as B } from '../../design/match.js';
import { glEinrichten } from './matchgl.js';
import { sieht, sturmRadius, spezialOrte, zielGegner, schussZiel, schussWeite, trifftBis, raster, posaunen, stadtOffen, versteckt, RX, RY } from '../logik/match.js';

const F = B.farben, D = B.ding, G = B.figur.mass, rund = Math.PI * 2; // G = Größe einer Figur, daran hängen auch Ringe und Effekte
const mal = (a, b, t) => a + (b - a) * t;
const eins = (v) => Math.min(1, Math.max(0, v));
const weich = (rate, dt) => 1 - Math.exp(-rate * dt); // Anteil des Wegs in dieser Zeit, bei jeder Bildrate gleich schnell
const drehung = (richtung) => Math.PI / 2 - richtung / 256 * rund; // Richtung im Spiel (0 = rechts, 64 = unten) → Drehung des Modells
const hinten = (p, q) => p.tief - q.tief; // von hinten nach vorne
const kurz = (w) => w - rund * Math.round(w / rund); // kürzester Weg herum

export function matchBildEinrichten(leinwand, bilder, netze, ruhig, beiVerlust) {
  const g = glEinrichten(leinwand, bilder, netze, beiVerlust);
  let b = 0, h = 0, E = 1, E1 = 1, dichte = 1, stufe = 0, seite = null; // Pixel; E = Pixel je Feld, E1 = ohne Zurückgehen der Kamera
  const kam = { x: 0, y: 0, auf: 1, da: false };
  let teilchen = [], kruemel = [], knalle = [], wolkchen = [], fig = [], karte = null, beben = 0, lauf = { zeit: 0, stufe: 0, seitFall: -1, versteckt: 0, augeNeu: 0, dunkel: 0 }, ruck = 0, wx = 0, wy = 0, visier = null, streifen = null, streifenLang = 0, posaunenZahl = 7; // wx/wy = Wackeln des Bilds

  function messen(breite, hoehe, gleich = false) { // gleich = nur die Schärfe ändert sich, die Kamera bleibt
    if (!(breite > 0 && hoehe > 0)) return; // beim Drehen meldet der Browser manchmal kurz 0: Damit würde jede Zahl kaputtgehen
    seite = [breite, hoehe]; dichte = Math.min(window.devicePixelRatio || 1, B.schaerfe[stufe]);
    b = Math.round(breite * dichte); h = Math.round(hoehe * dichte);
    g.messen(b, h);
    E1 = E = Math.sqrt(b * h / (B.sicht.breite * B.sicht.tiefe * B.schraeg));
    if (!gleich) kam.da = false;
  }
  // Schwaches Handy: gröber zeichnen (Stufe aus js/logik/matchtempo.js)
  function schaerfe(n) { stufe = Math.min(n, B.schaerfe.length - 1); if (seite) messen(...seite, true); }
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
  // Verlorenes Leben: Das Manna fliegt über dem Kopf weg und löst sich auf
  function lebenWeg(e) {
    if (imBild(e.x, e.y)) for (let k = 0; k < (e.weg || 1) && kruemel.length < 12; k++) {
      const seite = lebenOrt(e.leben + k, fig[e.i].voll);
      kruemel.push({ x: e.x + seite, y: e.y, hoch: B.leben.hoch, vx: seite * 1.5 + (Math.random() - 0.5), vy: 0, alt: 0 });
    }
  }
  const lebenOrt = (k, n) => (k - (n - 1) / 2) * B.leben.breit; // Platz des k-ten Lebens über dem Kopf

  // Die Karte einmal in fertige Zeichen-Aufträge übersetzen: { tief = Reihenfolge, malen, x, y }. Pro Bild wird daraus nur noch ausgewählt.
  function karteBauen(z) {
    const k = raster(z.w), n = k.n, mix = (x, y) => ((x * 7 + y * 13 + x * y * 3) % 11 + 11) % 11, k0 = { fels: [], busch: [], haufen: [], wo: new Int8Array(n * n).fill(-1), n, stadt: [], zier: [], boden: null };
    const px = D.feldPx, stein = (x, y) => { const m = mix(x, y), name = 'fels' + (m & 1), o = { px, mitte: D.fels.hoch, spiegeln: m % 4 > 1 }; k0.fels.push({ tief: y + 0.5, malen: () => bild(name, x + 0.5, y + 0.5, o), x: x + 0.5, y: y + 0.5, frei: x + 1 >= n || k.hart[y * n + x + 1] !== 1 }); };
    let x0 = n, x1 = 0, y0 = n, y1 = 0;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = y * n + x, mx = x + 0.5, my = y + 0.5, m = mix(x, y);
      if (k.hart[i] === 1) stein(x, y);
      if (k.hart[i] === 2) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); k0.stadt.push({ x: mx, y: my, m }); }
      if (k.busch[i]) {
        if (k0.wo[i] < 0) k0.haufen.push(haufenBauen(k, k0.wo, i, k0.haufen.length));
        const hf = k0.haufen[k0.wo[i]];
        k0.busch.push({ tief: my + 0.02, x: mx, y: my, hf, m, farbe: F.busch[(x + y) & 1], letztes: false, malen: () => { // Hecke: füllt genau ihr Feld. Ist jemand darin zu sehen, klappt der ganze Busch weg
          if (hf.auf < 0.98) bild('busch' + (m & 1), mx, my, { px, mitte: D.busch.hoch, spiegeln: m % 4 > 1, alpha: 1 - hf.auf, lang: 1 - D.busch.flacher * hf.auf });
        } });
      }
    }
    for (const s of k0.stadt) { s.turm = (s.x < x0 + 1 || s.x > x1 - 1) && (s.y < y0 + 1 || s.y > y1 - 1); s.warten = (s.m / 10 * 0.5 + 0.5 * Math.abs(s.x - x0) / (x1 - x0)) * B.stadt.welleSek; }
    k0.stadt = k0.stadt.map((s) => ({ tief: s.y, malen: () => stadtTeil(s), x: s.x, y: s.y, s, frei: s.x > x1 - 1 }));
    for (const u of k0.busch) u.letztes = k0.wo[Math.floor(u.y) * n + Math.floor(u.x) + 1] < 0; // rechts daneben ist kein Busch mehr: Dort fällt der Schatten hin
    k0.boden = { x0, x1, y0, y1 };
    for (let i = -1; i <= n; i++) { stein(i, -1); stein(i, n); if (i >= 0 && i < n) { stein(-1, i); stein(n, i); } } // Felsrand rund um die Karte, dahinter lose Brocken
    for (let i = -2; i <= n + 1; i++) for (const [x, y] of [[i, -2], [i, n + 1], [-2, i], [n + 1, i]]) if (mix(x, y) > 6) stein(x, y);
    k0.zier = B.palmen.map(([x, y, gr, sp]) => ({ tief: y, x, y, malen: () => { scheibe(x + 0.4, y + 0.15, 0.6 * gr, F.schatten); bild('palme', x, y, { px: D.palme.px, mitte: D.palme.hoch, gross: gr, spiegeln: sp, drehen: ruhig ? 0 : 0.012 * Math.sin(lauf.zeit * 1.1 + x) }); } }));
    return k0;
  }
  // Felder, die zusammen ein Busch sind, und die Kanten außen herum. auf = 0 Hecke steht, 1 weggeklappt
  function haufenBauen(k, wo, start, nr) {
    const n = k.n, hf = { auf: 0, kanten: [] }, offen = [start]; wo[start] = nr;
    while (offen.length) {
      const i = offen.pop(), x = i % n, y = (i - x) / n;
      for (const [dx, dy, kante] of [[1, 0, [x + 1, y, x + 1, y + 1]], [-1, 0, [x, y, x, y + 1]], [0, 1, [x, y + 1, x + 1, y + 1]], [0, -1, [x, y, x + 1, y]]]) {
        const a = x + dx, c = y + dy, j = c * n + a;
        if (a < 0 || c < 0 || a >= n || c >= n || !k.busch[j]) hf.kanten.push(kante); else if (wo[j] < 0) { wo[j] = nr; offen.push(j); }
      }
    }
    return hf;
  }
  // Boden unter den Büschen: grüne Felder mit klarer Kante. So weit reicht der Busch, egal ob die Hecke steht oder weggeklappt ist
  function buschBoden(z, sichtbar, dt) {
    for (const hf of karte.haufen) hf.drin = false;
    z.p.forEach((p, i) => { if (!p.platz && sichtbar[i]) { const nr = karte.wo[Math.floor(p.y) * karte.n + Math.floor(p.x)]; if (nr >= 0) karte.haufen[nr].drin = true; } });
    for (const hf of karte.haufen) {
      hf.auf += ((hf.drin ? 1 : 0) - hf.auf) * weich(D.busch.rate, dt); if (hf.auf < 0.01) hf.auf = 0;
      for (const k of hf.kanten) if (imBild(k[0], k[1], 2)) g.rechteck(X(k[0] - 0.06), Y(k[1] - 0.07), X(k[2] + 0.06), Y(k[3] + 0.07), F.buschRand);
    }
    for (const u of karte.busch) if (imBild(u.x, u.y, 1)) g.rechteck(X(u.x - 0.5), Y(u.y - 0.5), X(u.x + 0.5), Y(u.y + 0.5), u.farbe);
    for (const u of karte.busch) if (u.hf.auf && imBild(u.x, u.y, 1)) bild('halme' + (u.m & 1), u.x, u.y, { px: D.feldPx, mitte: D.halme.hoch, spiegeln: u.m % 4 > 1, alpha: u.hf.auf });
  }
  // Ein Feld Stadtmauer: heil, mit Rissen, beim Einsturz sinkt es zusammen
  function stadtTeil(s) {
    const art = s.turm ? 'turm' : 'mauer', wackelt = ruhig ? 0 : beben * B.stadt.beben * Math.sin(lauf.zeit * 70 + s.m * 2), seit = lauf.seitFall - s.warten;
    if (seit < 0) { bild(art + lauf.stufe, s.x + wackelt, s.y, { px: D.feldPx, mitte: D[art].hoch }); return; }
    const t = seit / B.stadt.sinkSek; if (t < 1) bild(art + '2', s.x + wackelt * 2, s.y, { px: D.feldPx, mitte: D[art].hoch, lang: 1 - 0.85 * t * t, alpha: 1 - eins((t - 0.7) / 0.3), drehen: ruhig ? 0 : (s.m % 2 ? 1 : -1) * 0.12 * t });
  }
  function stadtBoden(k) { // Pflaster als Schachbrett, darauf nach dem Einsturz die Trümmer
    const { x0, x1, y0, y1 } = k.boden; if (x1 <= x0) return;
    const feld = (a, c, d, e, farbe) => g.rechteck(X(a), Y(c), X(d), Y(e), farbe);
    feld(x0 - 0.12, y0 - 0.12, x1 + 0.12, y1 + 0.12, F.pflasterRand); feld(x0, y0, x1, y1, F.pflaster[0]);
    for (let y = y0; y < y1; y++) for (let x = x0 + ((y - y0) & 1); x < x1; x += 2) if (imBild(x + 0.5, y + 0.5, 1)) feld(x, y, x + 1, y + 1, F.pflaster[1]);
    if (lauf.seitFall >= 0) for (const { x, y, s } of k.stadt) if (lauf.seitFall > s.warten + B.stadt.sinkSek * 0.4 && imBild(x, y, 1)) bild('truemmer' + (s.m & 1), x, y, { px: D.feldPx, mitte: D.truemmer.hoch, spiegeln: s.m % 4 > 1, alpha: B.stadt.truemmer });
  }

  // Neue Runde: alles auf Anfang
  function neu(z) {
    teilchen = []; kruemel = []; knalle = []; wolkchen = []; karte = karteBauen(z); beben = 0; ruck = 0; kam.da = false; visier = null; streifen = null; lauf.versteckt = 0; lauf.dunkel = 0;
    posaunenZahl = z.w.posaunen.anzahl;
    fig = z.p.map((p) => ({ // unten/oben = Drehung der Beine/des Oberkörpers, gang = läuft 0…1, takt = Stelle im Schritt, wurf = Zeit seit dem Schuss, bereit = holt aus 0…1
      blitz: 0, wurf: 1e6, bereit: 0, gang: 0, takt: Math.random() * rund, unten: drehung(p.blick), oben: drehung(p.blick), ziel: 0, hoch: 0, voll: z.w.leben, plus: 0, x: p.x, y: p.y, um: 0, puls: Math.random() * 6,
    }));
  }

  // Ereignisse eines Rechenschritts in Effekte übersetzen
  function ereignis(e) {
    const f = fig[e.i], ich = e.i === 0;
    if (e.art === 'schuss') { f.wurf = 0; f.ziel = drehung(e.ziel); if (e.figur === 'paulus') spritzen(e.x, e.y, G, F.holz, 2, 1.2, 0.06); } else if (e.art === 'treffer') {
      f.blitz = B.dauer.blitzMs; if (ich && !ruhig) ruck = 1;
      spritzen(e.x, e.y, 0.9 * G, F.funke, 9, 3 + G); lebenWeg(e);
    } else if (e.art === 'geschuetzt' || e.art === 'abgefangen') spritzen(e.x, e.y, 0.8, e.was === 'wasserwand' ? F.wasser : F.holz, 6, 2.4);
    else if (e.art === 'manna') { f.plus = 1; spritzen(e.x, e.y, 0.9 * G, F.funke, 12, 2.6, 0.08); } else if (e.art === 'weht') { f.blitz = B.dauer.blitzMs; if (ich && !ruhig) ruck = 1; spritzen(e.x, e.y, 0.6, [F.staub], 8, 2.4, 0.1); lebenWeg(e); } else if (e.art === 'verweht') spritzen(e.x, e.y, 0.1, [F.staub], 3, 1.6, 0.08);
    else if (e.art === 'ko') { // erledigt: Knall und weg (Wunsch Lukas 27.12.2026: wie in anderen Spielen)
      knalle.push({ x: e.x, y: e.y, alt: 0, dreh: Math.random() }); spritzen(e.x, e.y, 0.7, [...F.funke, F.staub, F.schrift], 34, 6, 0.16);
      if (!ruhig && (ich || e.von === 0)) ruck = ich ? 1.8 : 1;
    } else if (e.art === 'prallt') spritzen(e.x, e.y, B.flughoehe * 0.8, e.figur === 'mose' ? F.wasser : e.figur === 'jakob' ? [F.staub] : F.holz, 6, 2.2, 0.07);
    else if (e.art === 'landet') { knalle.push({ x: e.x, y: e.y, alt: 0, platsch: true }); spritzen(e.x, e.y, 0.25, F.wasser, 14, 4, 0.12); spritzen(e.x, e.y, 0.3, F.krug, 5, 3, 0.1); }
    else if (e.art === 'griff') { spritzen(e.x, e.y, 0.5, [F.staub, F.schrift], 10, 3, 0.1); if (!ruhig && (ich || e.von === 0)) ruck = 0.6; }
    else if (e.art === 'posaune') { // jede Posaune lässt die Mauern beben, bei der letzten stürzen sie ein
      const faellt = e.n >= posaunenZahl; beben = 1; if (!ruhig) ruck = Math.max(ruck, faellt ? 2.2 : 0.35 + 0.08 * e.n);
      const teile = karte.stadt.filter((d) => imBild(d.x, d.y, 1));
      if (faellt) for (let i = 0; i < Math.min(B.stadt.wolken, teile.length); i++) { const { x, y, s } = teile[Math.floor(i * teile.length / Math.min(B.stadt.wolken, teile.length))]; wolkchen.push({ x, y: y + 0.3, alt: -s.warten * 1000 / B.stadt.wolkeMs, vx: Math.random() - 0.5, vy: Math.random() * 0.6 - 0.2, gross: 0.5 + Math.random() * 0.35, m: s.m }); }
      for (let i = 0; i < 2 + e.n && teile.length; i++) { const { x, y } = teile[Math.floor(Math.random() * teile.length)]; spritzen(x, y + 0.5, 1.1, F.putz, faellt ? 5 : 2, faellt ? 4 : 1.2, faellt ? 0.15 : 0.08); }
    } else if (e.art === 'spezial') { f.wurf = 0; f.ziel = drehung(e.ziel); spritzen(e.x, e.y, 0.3, e.was === 'wasserwand' || e.was === 'brunnen' ? F.wasser : [F.staub], 14, 3.2, 0.12); if (e.was === 'griff') f.wurf = 1e6; }
  }
  const konfetti = () => { const p = fig[0]; if (!ruhig) for (let i = 0; i < 4; i++) spritzen(p.x, p.y, 1.6 + i * 0.4, F.konfetti, 14, 5, 0.12); };

  // Knall beim Erledigen: Zackenstern in der Luft, Druckwelle am Boden
  function knallMalen(k) {
    if (k.platsch) { ring(k.x, k.y, B.krug.platsch * (0.4 + 0.6 * Math.sqrt(k.alt)), F.wasser[0], 0.3 * (1 - k.alt) + 0.02, 1 - k.alt); return; } // Krug zerspringt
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
    f.oben = f.unten + kurz(f.oben - f.unten); // nie ganze Umdrehungen auseinander, sonst wickelt sich der Mantel um die Figur (schwarze Zacken)
    const dreh = f.oben - f.unten; if (Math.abs(dreh) > m.verdrehtHart) f.unten = f.oben - Math.sign(dreh) * m.verdrehtHart; // bei schnellem Wenden zieht der Oberkörper die Beine mit
    f.hoch += ((p.sprung ? m.sprungHoch : 0) - f.hoch) * weich(18, dt);
    f.bereit += ((ziel !== null ? 1 : 0) - f.bereit) * weich(m.gangRate, dt);
    f.takt = (f.takt + vor * weg / (m.schritt * G) * rund) % rund;
  }
  // Wurf: Arm schnellt hoch, schlägt nach vorne durch und kommt zurück. t = Anteil der Zeit → Winkel (minus = oben)
  const wurfArm = (t) => { const m = B.figur; if (t >= 1) return 0; return t < 0.12 ? m.ausholen * t / 0.12 : t < 0.45 ? mal(m.ausholen, m.durchschlag, (t - 0.12) / 0.33) : mal(m.durchschlag, 0, (t - 0.45) / 0.55); };
  function figur(z, i, zeit) {
    const p = z.p[i], f = fig[i], m = B.figur, weg = p.platz > 1 ? f.um : 0, s = Math.sin(f.takt), c = Math.cos(f.takt), a = f.gang, still = ruhig ? 0 : 1;
    const t = f.wurf / B.dauer.angriffMs, haelt = p.haft > z.t, springt = p.sprung > 0, zwei = p.art === 'jakob' || p.art === 'isaak'; // Jakob greift und Isaak wirft mit beiden Händen
    const arm = springt ? m.ausholen : t < 1 ? wurfArm(t) : m.ausholen * m.bereit * f.bereit + (p.art === 'isaak' ? 0 : 0.16 * s * a), waffe = (p.art !== 'paulus' && p.art !== 'isaak') || t < 0 ? 1 : eins((t - 0.75) / 0.5); // Hering und Krug fliegen weg, dann hat er den nächsten in der Hand
    const stoss = p.art === 'jakob' && t < 1 ? m.stoss * Math.sin(Math.PI * eins(t * 1.4)) : 0, zappelt = haelt && still ? 0.05 * Math.sin(zeit * 45) : 0; // Jakob wirft sich beim Greifen nach vorne; wer festgehalten wird, zerrt
    const jubel = f.hoch * still + (z.ende && p.platz === 1 && still ? Math.abs(Math.sin(zeit * 7)) * 0.5 : 0), hebt = 0.045 * Math.abs(s) * a * still;
    const geschuetzt = !p.platz && z.t < p.schutz; // gerade getroffen: blinkt, solange ihn nichts treffen kann
    const k = E * m.gross * G * (1 + 0.1 * f.plus + B.knall.auf * weg); // erledigt: bläht sich weiß auf und ist weg
    g.netz(p.art, {
      x: X(f.x + Math.sin(f.oben) * stoss + zappelt), y: Y(f.y + Math.cos(f.oben) * stoss, jubel) - hebt * k, k, lang: 1 + 0.018 * Math.sin(zeit * 3 + f.puls) * (1 - a) * still, unten: f.unten, oben: f.oben,
      fuss: [-m.fussWeit * c * a, m.fussHoch * Math.max(0, s) * a, m.fussWeit * c * a, m.fussHoch * Math.max(0, -s) * a],
      arm: [arm, t < 0.5 ? 0.1 * Math.sin(Math.PI * eins(t * 2)) : 0, 0, waffe], armLinks: zwei && (springt || t < 1 || p.art === 'isaak') ? arm : -0.22 * s * a, griff: m.griff[p.art] || m.griff.sonst, wank: 0.05 * s * a * still, vor: 0.10 * a * still, kopf: 0.03 * Math.cos(f.takt * 2) * a * still,
      alpha: geschuetzt ? (ruhig || Math.sin(zeit * B.blinken) > 0 ? 0.5 : 0.95) : i ? 1 : mal(1, m.versteckt, lauf.dunkel), weiss: weg ? 0.9 : f.blitz > 0 ? 0.65 * f.blitz / B.dauer.blitzMs : 0,
    });
  }
  // Leben über dem Kopf: ein Manna je Leben, verlorene bleiben als dunkle Lücke. Bei dir steht „Du“ darüber.
  function schild(z, i, du, zeit) {
    const p = z.p[i], f = fig[i], m = B.leben, n = z.w.leben, mb = bilder.manna, breit = m.breit * E * 1.02, sy = Math.max(breit * (i && typeof du === 'string' ? 0.7 : 1.7), Y(f.y, m.hoch)), rand = 0.05 * E;
    if (Y(f.y, 0.5) < 0) return; // steht über dem Bildrand: keine Leben ohne Figur
    for (let k = 0; k < n; k++) {
      const x = X(f.x + lebenOrt(k, n)), da = k < p.leben, letztes = da && p.leben === 1;
      const gr = breit * (letztes && !ruhig ? 1.12 + 0.14 * Math.sin(zeit * 9) : 1) * (k === p.leben - 1 ? 1 + 0.7 * f.plus : 1);
      g.ring(x, sy, gr * 0.46 + rand, gr * 0.46 + rand, 0, 0, letztes ? F.gefahr : F.kontur, 1);
      g.ring(x, sy, gr * 0.44, gr * 0.44, 0, 0, da ? F.lebenVoll : F.lebenLeer, 1); if (da) g.bild('manna', x, sy, gr * 0.84, gr * 0.84 * mb.height / mb.width);
    }
    munition(p, z.w, X(f.x), sy + breit * m.munition, breit * n, i, zeit);
    const oben = sy - breit * 1.02;
    if (i) { if (typeof du !== 'string') text(du[i], X(f.x), oben, m.name, F.schrift); return; }
    const a = B.auge, da = lauf.versteckt > 0; text(typeof du === 'string' ? du : du[0], X(f.x - (da ? a.luft : 0)), oben, m.schrift, F.du);
    if (da) auge(X(f.x + a.neben), oben, a.gross * E * (1 + a.springt * lauf.augeNeu), lauf.versteckt > 1);
  }
  // Munition unter den Leben (Wunsch Lukas 27.12.2026: „auch bei gegnern wäre wichtig“): je Schuss ein Feld, das nächste füllt sich. Blau = lädt am Brunnen schneller
  function munition(p, w, x, y, breit, i, zeit) {
    const n = w.angriffe, h2 = B.leben.balken * E / 2, rand = 0.045 * E, luft = 0.05 * E, teil = (breit - luft * (n - 1)) / n, l = x - breit / 2, kasten = (x0, x1, dick, farbe, alpha) => g.rechteck(x0, y - dick, x1, y + dick, farbe, alpha);
    const farbe = p.kraft ? F.wasser[1] : i ? F.gegner : F.du;
    kasten(l - rand, l + breit + rand, h2 + rand, F.kontur);
    for (let k = 0; k < n; k++) {
      const x0 = l + k * (teil + luft), voll = k < p.vorrat ? 1 : k === p.vorrat ? eins(p.laden / (w.ladenSek * w.takt)) : 0;
      kasten(x0, x0 + teil, h2, F.munitionLeer); if (voll) kasten(x0, x0 + teil * voll, h2, farbe, voll === 1 || (p.kraft && !ruhig && Math.sin(zeit * 14) > 0) ? 1 : 0.55);
    }
  }
  // Festgehalten von Jakob: Arme wie ein Seil um den Bauch, am Boden läuft die Zeit ab
  function fessel(z, i) {
    const p = z.p[i], f = fig[i], rest = eins((p.haft - z.t) / (z.w.spezial.griff.haltSek * z.w.takt)); if (p.haft <= z.t) return;
    const y = Y(f.y, B.fessel.hoch), rx = B.fessel.weit * E, ry = rx * 0.5;
    for (const [dick, farbe] of [[0.24, F.kontur], [0.15, F.fessel]]) { const d = dick * E / 2; g.ring(X(f.x), y, rx + d, ry + d, rx - d, ry - d, farbe, 1, 0.1, Math.PI - 0.1); }
    ring(f.x, f.y, B.fessel.kreis, F.kontur, 0.2, 0.6); ring(f.x, f.y, B.fessel.kreis, F.fessel, 0.12, 1, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * rest);
  }
  // Auge neben „Du“ im Busch (Rückmeldung Lukas 27.12.2026: „mein charakter ist aktuell sichtbar oder?“): durchgestrichen = keiner sieht dich, offen und rot = sie sehen dich
  function auge(x, y, r, offen) {
    const mandel = (gr) => Array.from({ length: 16 }, (_, k) => { const w = k / 8 * Math.PI; return [x + Math.cos(w) * r * 0.66 * gr, y + Math.sin(w) * Math.abs(Math.sin(w)) ** 0.4 * r * 0.40 * gr]; });
    g.ring(x, y, r, r, 0, 0, F.kontur); g.ring(x, y, r * 0.86, r * 0.86, 0, 0, offen ? F.visier : F.du);
    g.vieleck(mandel(1.12), F.kontur); g.vieleck(mandel(0.92), F.schrift); g.ring(x, y, r * 0.24, r * 0.24, 0, 0, F.kontur);
    if (offen) return; const q = r * 0.56; g.zug([[x - q, y + q], [x + q, y - q]], r * 0.36, F.du); g.zug([[x - q, y + q], [x + q, y - q]], r * 0.18, F.kontur);
  }
  // Dein Kreis am Boden zeigt vorne deine drei Angriffe, wie der Knopf
  function deinKreis(z, zeit) {
    const p = z.p[0], f = fig[0], n = z.w.angriffe, rad = 0.72 * G + 0.08, dick = 0.1 + 0.03 * G, stueck = Math.PI * 1.1 / n;
    scheibe(f.x, f.y, rad, F.du, 0.25); ring(f.x, f.y, rad, F.leer, dick * 0.55); ring(f.x, f.y, rad, F.kontur, dick + 0.09, 0.85, -0.06 - Math.PI * 0.05, Math.PI * 1.05 + 0.02);
    for (let k = 0; k < n; k++) { // von links nach rechts, vorne unten
      const von = Math.PI * 1.05 - (k + 1) * stueck + 0.06, bis = Math.PI * 1.05 - k * stueck - 0.06, voll = k < p.vorrat ? 1 : k === p.vorrat ? p.laden / (z.w.ladenSek * z.w.takt) : 0;
      ring(f.x, f.y, rad, F.leer, dick, 1, von, bis); if (voll) ring(f.x, f.y, rad, F.du, dick, voll === 1 ? 1 : 0.55, bis - (bis - von) * voll, bis);
    }
    if (p.spezial >= z.w.spezial.treffer) ring(f.x, f.y, rad + 0.17, F.spezialRand, 0.07, ruhig ? 0.8 : 0.5 + 0.4 * Math.sin(zeit * 6));
  }

  // Visier unter dem Gegner, den dein Schuss gerade nimmt (Wunsch Lukas 27.12.2026: „wo sehe ich wo mein autozielen aktuell hingeht?“).
  // Blass = er steht noch zu weit weg oder ist gerade geschützt. Wechselt das Ziel, rutscht der Ring hinüber.
  function visierZeigen(z, wer, dt, zeit) {
    if (wer < 0) { if (visier) { visier.da -= dt * 7; if (visier.da <= 0) visier = null; } } else {
      const f = fig[wer];
      if (!visier) visier = { wer, da: 0, dx: 0, dy: 0, nah: 0 };
      if (visier.wer !== wer) { visier.dx += fig[visier.wer].x - f.x; visier.dy += fig[visier.wer].y - f.y; visier.wer = wer; }
      visier.da = Math.min(1, visier.da + dt * 9); visier.nah += ((trifftBis(z, 0, wer) && z.t >= z.p[wer].schutz ? 1 : 0) - visier.nah) * weich(14, dt);
    }
    if (!visier) return;
    const v = visier, f = fig[v.wer], q = 1 - weich(16, dt); v.dx *= q; v.dy *= q;
    const x = f.x + v.dx, y = f.y + v.dy, rad = (0.74 * G + 0.16) * (1.25 - 0.25 * v.da), dreh = ruhig ? 0 : zeit * 1.1, alpha = v.da * mal(0.4, 1, v.nah);
    for (let k = 0; k < 4; k++) { const von = dreh + k * Math.PI / 2, bis = von + 1.05; ring(x, y, rad, F.kontur, 0.2, alpha * 0.85, von - 0.05, bis + 0.05); ring(x, y, rad, F.visier, 0.11, alpha, von, bis); }
  }
  // Zielstreifen auf dem Boden, solange der rechte Daumen zieht. Er zeigt, wohin der Schuss wirklich fliegt (samt Zielhilfe). ziel = { richtung, spezial }
  // Weißer oder gelber Rand mit dunkler Kante: Hell auf hellem Sand sieht man sonst kaum
  const zielRand = (form, farbe) => { g.zug(form, B.zielRand.dunkel * E, F.kontur, true); g.zug(form, B.zielRand.hell * E, farbe, true); };
  const zielRing = (x, y, r, farbe) => { ring(x, y, r, F.kontur, B.zielRand.dunkel); ring(x, y, r, farbe, B.zielRand.hell); };
  function zielZeigen(z, ziel, dt) {
    const p = z.p[0], a = z.w.figuren[p.art], f = fig[0];
    if (ziel.spezial && a.spezial === 'griff') { // Sprungbahn bis dahin, wo er landet
      const [[x, y]] = spezialOrte(z, 0, ziel.richtung), dx = RX[ziel.richtung], dy = RY[ziel.richtung], br = z.w.koerper, l = Math.hypot(x - p.x, y - p.y), ecke = (w, q) => [X(f.x + dx * w - dy * q), Y(f.y + dy * w + dx * q)], form = [ecke(0.4, -br), ecke(l, -br), ecke(l + br * 0.8, 0), ecke(l, br), ecke(0.4, br)];
      g.vieleck(form, F.spezial); zielRand(form, F.spezialRand); return;
    }
    if (ziel.spezial && a.spezial === 'brunnen') { const [[x, y]] = spezialOrte(z, 0, ziel.richtung), s = z.w.spezial.brunnen; scheibe(x, y, s.kreis, F.brunnen); zielRing(x, y, s.kreis, F.brunnenRand); scheibe(x, y, s.radius, F.spezial); zielRing(x, y, s.radius, F.spezialRand); return; }
    if (ziel.spezial) { for (const [x, y] of spezialOrte(z, 0, ziel.richtung)) { const r = z.w.spezial[a.spezial].radius; scheibe(x, y, r, F.spezial); zielRing(x, y, r, F.spezialRand); } return; }
    const soll = ziel.wirklich / 256 * rund; streifen = streifen === null ? soll : streifen + kurz(soll - streifen) * weich(30, dt);
    if (a.bogen) { // Krug: gepunkteter Bogen und der Kreis, in dem er trifft
      streifenLang = streifenLang ? streifenLang + (ziel.weite - streifenLang) * weich(24, dt) : ziel.weite; const x = f.x + Math.cos(streifen) * streifenLang, y = f.y + Math.sin(streifen) * streifenLang, n = Math.ceil(streifenLang * 2.2);
      for (let k = 1; k < n; k++) { const t = k / n, px = X(mal(f.x, x, t)), py = Y(mal(f.y, y, t), krugHoch(t, streifenLang)); g.ring(px, py, 0.1 * E, 0.1 * E, 0, 0, F.kontur); g.ring(px, py, 0.06 * E, 0.06 * E, 0, 0, F.zielenRand); }
      scheibe(x, y, a.breit, F.zielen); zielRing(x, y, a.breit, F.zielenRand); return;
    }
    const frei = schussWeite(z, 0, ziel.wirklich), ganz = frei >= a.weite; streifenLang = streifenLang ? streifenLang + (frei - streifenLang) * weich(30, dt) : frei; // vor einer Wand ist Schluss
    const dx = Math.cos(streifen), dy = Math.sin(streifen), br = a.breit, weite = Math.max(0.7 * G, streifenLang), ecke = (l, q) => [X(f.x + dx * l - dy * q), Y(f.y + dy * l + dx * q)];
    const spitze = a.nahkampf ? Array.from({ length: 9 }, (_, k) => { const v = (k / 8 - 0.5) * Math.PI; return ecke(weite + Math.cos(v) * br, Math.sin(v) * br); }) : [ecke(weite, -br), ecke(weite + (ganz ? br * 0.45 : 0), 0), ecke(weite, br)]; // nah: rund, genau so weit reicht sein Griff
    const form = [ecke(0.6 * G, -br * 0.8), ...spitze, ecke(0.6 * G, br * 0.8)];
    g.vieleck(form, F.zielen); zielRand(form, F.zielenRand);
  }

  // Höhe des Krugs auf seinem Weg: t = Anteil 0…1, weit = Felder
  const krugHoch = (t, weit) => mal(B.krug.ab, 0, t) + 4 * t * (1 - t) * (B.krug.bogen + B.krug.jeFeld * weit);
  // Wo ein Krug landet, sieht jeder: Der Kreis füllt sich, bis er da ist. Rot = einer von den anderen, da musst du raus
  function landeKreis(z, o, t) {
    const a = z.w.figuren[o.art], rest = eins((o.weite - o.weg - a.flug / z.w.takt * t) / o.weite), farbe = o.von ? F.gefahr : F.schrift;
    scheibe(o.zx, o.zy, a.breit, farbe, 0.28); scheibe(o.zx, o.zy, a.breit * (1 - rest), farbe, 0.5);
    if (o.von) gefahrRing(o.zx, o.zy, a.breit); else { ring(o.zx, o.zy, a.breit, F.kontur, 0.17, 0.85); ring(o.zx, o.zy, a.breit, farbe, 0.08); }
  }
  // Gefahr erkennt man nicht nur an der Farbe: dunkler Rand, darin rot und weiß gestreift. Das bleibt auch bei Rot-Grün-Schwäche und in Grau deutlich
  function gefahrRing(x, y, r) {
    const n = B.gefahr.streifen, stueck = rund / n; ring(x, y, r, F.kontur, B.gefahr.rand); ring(x, y, r, F.gefahr, B.gefahr.dick);
    for (let k = 0; k < n; k++) ring(x, y, r, F.schrift, B.gefahr.dick, 1, k * stueck, (k + 0.42) * stueck);
  }
  // Schmale Schüsse der anderen: roter Fleck am Boden, genau so breit, wie sie treffen. Die Welle sieht man auch so
  function schussBoden(z, o, alt, t) {
    const a = alt.g.get(o.id), x = a ? mal(a.x, o.x, t) : o.x, y = a ? mal(a.y, o.y, t) : o.y, br = z.w.figuren[o.art].breit;
    if (imBild(x, y)) { scheibe(x, y, br + 0.06, F.kontur, 0.55); scheibe(x, y, br, F.gefahr, 0.6); }
  }
  // Der Kreis um einen Brunnen: Darin laden die Schüsse schneller. Der Rand läuft ab wie eine Uhr
  function brunnenKreis(z, k, t) {
    const s = z.w.spezial.brunnen, auf = eins((z.t + t - k.seit) / 6), rest = eins((k.bis - z.t - t) / (k.bis - k.seit));
    scheibe(k.x, k.y, s.kreis * auf, F.brunnen); ring(k.x, k.y, s.kreis * auf, F.kontur, 0.2, 0.6); ring(k.x, k.y, s.kreis * auf, F.brunnenRand, 0.13, 1, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * rest);
  }

  // Wo geht es zur Stadt? Kleiner Pfeil um die Bildmitte, solange sie nicht zu sehen ist
  function wegweiser(z) {
    const o = B.wegweiser, k = karte.boden, sx = X(z.sturm.x) - b / 2, sy = Y(z.sturm.y) - h / 2, nah = (v, von, bis) => Math.min(bis, Math.max(von, v));
    const ab = Math.max(Math.abs(X(nah(kam.x, k.x0, k.x1)) - b / 2) / b, Math.abs(Y(nah(kam.y, k.y0, k.y1)) - h / 2) / h) * 2, alpha = eins((ab - 0.9) * 8); // nächster Punkt der Stadt, 1 = Bildrand
    if (!alpha) return;
    const l = Math.hypot(sx / b, sy / h) || 1, x = b / 2 + sx / l * o.weit, y = h / 2 + sy / l * o.weit, wi = Math.atan2(sy, sx), r = o.gross * E, tb = bilder.turm0, hoch = r * 1.5;
    const ecke = (w, weit) => [x + Math.cos(wi + w) * weit, y + Math.sin(wi + w) * weit];
    g.vieleck([ecke(0, r * 1.75), ecke(0.62, r * 1.12), ecke(-0.62, r * 1.12)], F.kontur, alpha); g.ring(x, y, r * 1.1, r * 1.1, 0, 0, F.kontur, alpha);
    g.vieleck([ecke(0, r * 1.52), ecke(0.45, r * 1.02), ecke(-0.45, r * 1.02)], F.lebenVoll, alpha); g.ring(x, y, r * 0.96, r * 0.96, 0, 0, F.lebenVoll, alpha);
    g.bild('turm0', x, y, hoch * tb.width / tb.height, hoch, { alpha });
  }

  // Wo ein Manna gerade ist: fällt vom Himmel, fliegt im Bogen aus einer Figur heraus oder liegt da
  function mannaOrt(m, z, t) {
    const w = z.w.manna, raus = m.ox !== null, rest = eins((m.ab - z.t - t) / ((raus ? w.fliegtSek : w.fallSek) * z.w.takt)), weg = 1 - rest;
    if (!rest || !raus) return { x: m.x, y: m.y, hoch: rest * B.mannaHoehe, rest };
    return { x: mal(m.ox, m.x, weg), y: mal(m.oy, m.y, weg), hoch: rest * B.platzen.hoch + 4 * weg * rest * B.platzen.bogen, rest };
  }

  // Staub über allem, was draußen liegt. Die Wolken am Rand kommen extra (wolken), damit Figuren vor ihnen stehen können.
  const wind = { punkte: Array.from({ length: 9 }, () => [0, 0]), alphas: new Float64Array(9) };
  const sturmFern = (r) => r > 0 && Math.max(b, h) * Math.SQRT2 < r * E * B.schraeg * 0.6;
  function sturmMalen(z, r, zeit) {
    if (sturmFern(r)) return;
    const mx = X(z.sturm.x), my = Y(z.sturm.y), rx = Math.max(0, r * E), ry = rx * B.schraeg, weit = 2 * (b + h) + Math.abs(mx) + Math.abs(my);
    g.ring(mx, my, weit, weit, r > 0.05 ? rx : 0, r > 0.05 ? ry : 0, F.sturm); if (r > 0.05) ring(z.sturm.x, z.sturm.y, r, F.sturmRand, 0.09); // die Kante, ab der es zählt
    for (let i = 0; i < 16; i++) { // Windstreifen, nur draußen: am Rand des Sturms blenden sie aus
      const v = 0.5 + (i * 7 % 10) / 12, x = ((i * 0.37 + (ruhig ? 0 : zeit * v)) % 1.3 - 0.15) * b, y = (i * 0.618 % 1) * h, l = (0.6 + (i % 4) * 0.35) * E, punkte = wind.punkte, alphas = wind.alphas; let da = false;
      for (let k = 0; k <= 8; k++) {
        const t = k / 8, px = x + l * t, py = y - 0.24 * E * t * (1 - t), d = Math.hypot((px - mx) / (rx + 1), (py - my) / (ry + 1)) - 1;
        punkte[k][0] = px; punkte[k][1] = py; alphas[k] = eins(d * rx / E * 2.5) * eins(Math.min(t, 1 - t) * 5); if (alphas[k] > 0) da = true;
      }
      if (da) g.zug(punkte, 0.07 * E, F.fetzen, false, alphas);
    }
  }
  function wolken(z, r, zeit, dinge) {
    if (sturmFern(r) || r <= 0.05) return;
    const n = Math.min(120, Math.max(8, Math.ceil(2 * Math.PI * r / B.wolkenAbstand))), dreh = ruhig ? 0 : zeit * 0.08;
    const alpha = mal(B.wolkenDuenn, 1, eins(r / B.wolkenVollAb)); // macht der Sturm ganz dicht, werden die Wolken durchsichtig: Man sieht bis zum Schluss, was passiert
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + dreh, x = z.sturm.x + Math.cos(a) * (r + 0.75), y = z.sturm.y + Math.sin(a) * (r + 0.75) + Math.max(0, Math.sin(a)) * B.wolkenVorn;
      if (imBild(x, y, 1.5)) dinge.push({ tief: y, malen: () => bild('sturm' + (i & 1), x, y, { alpha, mitte: D.sturm.hoch, gross: 0.82 + (i % 3) * 0.1 + (ruhig ? 0 : 0.05 * Math.sin(zeit * 2.4 + i * 1.7)), spiegeln: i % 4 > 1 }) });
    }
  }

  // Steht jemand unter einem Knopf (Mitte und Halbmesser in Bühnen-Pixeln)? Dann blendet die Anzeige ihn ab.
  const unterKnopf = (z, x, y, r) => fig.some((f, i) => !z.p[i].platz && (i === 0 || sieht(z, 0, i)) && Math.hypot(X(f.x) / dichte - x, Y(f.y, 0.7 * G) / dichte - y) < r + 0.6 * G * E / dichte);

  // z = Runde, alt = Stand davor (für weiche Übergänge), t = Anteil zwischen beiden 0…1, dt in s, ziel = null | { richtung, spezial }, du = Schild über dir,
  // vor = wo du nach dem nächsten Schritt stehst: Du wirst schon auf dem Weg dorthin gezeigt, die anderen auf dem Weg von alt nach z
  // Mit Freunden: du = Namen aller (dann steht über jedem seiner), schau = wem die Kamera folgt (0 = dir)
  function zeichnen(z, alt, t, dt, zeit, ziel, du, vor = null, schau = 0) {
    const ms = dt * 1000, w = z.w, sichtbar = z.p.map((p, i) => i === 0 || sieht(z, 0, i)), lebe = !z.p[0].platz && !z.ende;
    let wer = -1; // Gegner, den der Schuss gerade nimmt
    if (lebe && ziel && !ziel.spezial) { const s = schussZiel(z, 0, 1, ziel.richtung, ziel.weit); wer = s.wer; ziel.wirklich = s.ziel; ziel.weite = s.weite; } else if (lebe && !ziel) wer = zielGegner(z, 0);
    if (!ziel || ziel.spezial) { streifen = null; streifenLang = 0; }
    z.p.forEach((p, i) => {
      const f = fig[i], eigen = !i && vor, a = eigen ? p : alt.p[i] || p, n = eigen ? vor : p, x = mal(a.x, n.x, t), y = mal(a.y, n.y, t);
      const weg = Math.sqrt((x - f.x) * (x - f.x) + (y - f.y) * (y - f.y)); f.x = x; f.y = y;
      bewegen(z, i, weg, dt, !i && lebe && ziel ? drehung(ziel.wirklich ?? ziel.richtung) : null);
      f.blitz = Math.max(0, f.blitz - ms); f.plus = Math.max(0, f.plus - dt * 5);
      if (p.platz > 1) f.um = Math.min(1, f.um + ms / B.dauer.erledigtMs);
    });
    // Die Kamera folgt dir weich und bleibt in der Karte. Ist der Kampfplatz fast erreicht, zeigt die Kamera ihn ganz und bleibt stehen: So sieht man jeden Schuss kommen
    const k = B.kamera, sr = sturmRadius(z, z.t - 1 + t), platz = w.sturm.platz, an = eins((platz + k.platzAb - sr) / k.platzAb), da = an * an * (3 - 2 * an);
    const ganz = Math.min(1, h / (2 * platz + k.platzLuft) / B.schraeg / E1, b / (2 * platz + 2) / E1);
    const auf = mal(1, ganz, da); kam.auf += (auf - kam.auf) * (kam.da ? 1 - Math.pow(1 - k.aufWeich, dt * 60) : 1); E = E1 * kam.auf;
    const hb = b / E / 2, ht = h / E / B.schraeg / 2, rand = B.kamera.rand, klemmen = (v, halb) => (2 * halb >= w.feld + 2 * rand ? w.feld / 2 : Math.min(w.feld + rand - halb, Math.max(halb - rand, v)));
    const zx = mal(klemmen(fig[schau].x, hb), z.sturm.x, da), zy = mal(klemmen(fig[schau].y, ht), z.sturm.y - k.platzHoch, da), q = kam.da ? 1 - Math.pow(1 - B.kamera.weich, dt * 60) : 1;
    kam.x += (zx - kam.x) * q; kam.y += (zy - kam.y) * q; kam.da = true;
    ruck = Math.max(0, ruck - dt * 5);

    g.anfang(F.grund);
    wx = ruck > 0 ? Math.sin(zeit * 90) * ruck * B.kamera.ruck * dichte : 0; wy = ruck > 0 ? Math.cos(zeit * 77) * ruck * B.kamera.ruck * 0.6 * dichte : 0;
    const bb = B.boden.breite * E;
    g.bild('boden', X(w.feld / 2), Y(w.feld / 2), bb, bb * bilder.boden.height / bilder.boden.width);

    // am Boden: Pflaster der Stadt, Schatten, dein Kreis, Landeplätze, Zielhilfe
    const offen = stadtOffen(z), po = posaunen(z);
    lauf.zeit = zeit; lauf.stufe = B.stadt.rissAb.filter((n) => po >= n).length; lauf.seitFall = offen ? (z.t - 1 + t) / w.takt - w.posaunen.anzahl * w.posaunen.alleSek : -1;
    const stand = versteckt(z, 0); if (stand !== lauf.versteckt) { lauf.versteckt = stand; lauf.augeNeu = ruhig ? 0 : 1; }
    lauf.augeNeu = Math.max(0, lauf.augeNeu - dt * 5); lauf.dunkel += ((stand === 1 ? 1 : 0) - lauf.dunkel) * weich(D.busch.rate, dt); beben = Math.max(0, beben - dt * (offen ? 0.9 : 2.2));
    stadtBoden(karte);
    const kante = (x, y) => g.flaeche(X(x + 0.45), Y(y + 0.45), X(x + 0.82), Y(y + 0.27), X(x + 0.82), Y(y - 0.73), X(x + 0.45), Y(y - 0.55), F.schatten);
    for (const d of karte.fels) if (d.frei && imBild(d.x, d.y, 1)) kante(d.x, d.y);
    if (!offen) for (const d of karte.stadt) if (d.frei && imBild(d.x, d.y, 1)) kante(d.x, d.y);
    for (const d of karte.busch) if (d.letztes && d.hf.auf < 0.5 && imBild(d.x, d.y, 1)) kante(d.x, d.y);
    buschBoden(z, sichtbar, dt);
    for (const m of z.manna) {
      const o = mannaOrt(m, z, t);
      if (!imBild(o.x, o.y)) continue;
      scheibe(o.x, o.y, 0.36 * (1 - o.rest * 0.6), F.schatten);
      if (o.rest > 0 && m.ox === null) ring(m.x, m.y, 0.45 + o.rest * 0.5, F.mannaZiel, 0.05);
    }
    for (const k of z.bauten) if (k.art === 'brunnen' && imBild(k.x, k.y, 3)) brunnenKreis(z, k, t);
    if (!z.p[0].platz) deinKreis(z, zeit);
    for (const o of z.g) { const a = w.figuren[o.art]; if (a.bogen) { if (imBild(o.zx, o.zy)) landeKreis(z, o, t); } else if (o.von && !a.nahkampf && !a.durch) schussBoden(z, o, alt, t); }
    fig.forEach((f, i) => { if (sichtbar[i] && f.um < 1) scheibe(f.x + 0.1 * G, f.y + 0.04, 0.6 * G, F.schatten); });
    fig.forEach((f, i) => { if (i && !z.p[i].platz && sichtbar[i] && f.um < 1) { const r = B.gegnerRing; ring(f.x, f.y, r.radius * G, F.kontur, r.kante, r.deck * 0.8); ring(f.x, f.y, r.radius * G, F.gegner, r.dick, r.deck); } });
    visierZeigen(z, wer, dt, zeit);
    if (ziel && lebe) zielZeigen(z, ziel, dt);

    // Was im Sturm steht, kommt zuerst und verschwindet im Staub. Alles andere danach, von hinten nach vorne, samt den Wolken am Rand.
    const dinge = [], imStaub = [], hin = (x, y) => ((x - z.sturm.x) * (x - z.sturm.x) + (y - z.sturm.y) * (y - z.sturm.y) > (sr + 0.6) * (sr + 0.6) ? imStaub : dinge);
    for (const teil of [karte.fels, karte.busch, karte.stadt]) for (const d of teil) if (imBild(d.x, d.y, 2)) hin(d.x, d.y).push(d);
    for (const d of karte.zier) if (imBild(d.x, d.y, 5)) hin(d.x, d.y).push(d);
    for (const m of z.manna) {
      const o = mannaOrt(m, z, t);
      if (!imBild(o.x, o.y, 5)) continue;
      dinge.push({ tief: o.y, malen: () => bild('manna', o.x, o.y, { mitte: D.manna.hoch, hoch: o.hoch + (o.rest || ruhig ? 0 : 0.05 + 0.05 * Math.sin(zeit * 4 + m.id)), gross: (o.rest ? 1.1 : 1) * D.manna.gross, drehen: o.rest && m.ox !== null && !ruhig ? o.rest * 5 * (m.id % 2 ? 1 : -1) : 0 }) });
    }
    for (const k of z.bauten) {
      const auf = eins((z.t + t - k.seit) / 5), zu = eins((k.bis - z.t) / 8), gr = (auf < 1 ? auf * (1 + 0.35 * (1 - auf)) : 1) * (0.4 + 0.6 * zu);
      const name = k.art === 'wasserwand' ? 'saeule' : k.art, m = D[name];
      dinge.push({ tief: k.y, malen: () => { scheibe(k.x + 0.15, k.y + 0.08, k.r * 1.05 * gr, F.schatten); bild(name, k.x, k.y, { mitte: m.hoch, gross: k.r / m.radius * gr, lang: name !== 'saeule' || ruhig ? 1 : 1 + 0.05 * Math.sin(zeit * 9 + k.id) }); } });
    }
    for (const o of z.g) {
      const a = alt.g.get(o.id), x = a ? mal(a.x, o.x, t) : o.x, y = a ? mal(a.y, o.y, t) : o.y;
      if (!imBild(x, y)) continue;
      if (o.art === 'jakob') { // zupacken: ein kurzer Bogen vor ihm, etwa so breit, wie er trifft
        const da = eins(o.weg / o.weite), q = Math.atan2(RY[o.q], RX[o.q]), br = w.figuren.jakob.breit * B.schuss.griff, form = [], n = 12;
        for (let k = 0; k <= n; k++) { const v = q + (k / n - 0.5) * 2.5; form.push([X(x + Math.cos(v) * br), Y(y + Math.sin(v) * br, 0.5)]); }
        const spitz = form.map((_, k) => Math.sin(Math.PI * k / n)); dinge.push({ tief: y, malen: () => { g.zug(form, 0.46 * E, F.kontur, false, spitz.map((v) => 0.6 * v * (1.2 - da))); g.zug(form, 0.32 * E, F.schrift, false, spitz.map((v) => v * (1.2 - da))); } }); continue;
      }
      if (w.figuren[o.art].bogen) {
        const weg = eins(1 - Math.sqrt((x - o.zx) * (x - o.zx) + (y - o.zy) * (y - o.zy)) / o.weite);
        dinge.push({ tief: y, malen: () => { scheibe(x, y, 0.2, F.schatten); bild('krug', x, y, { px: D.krug.px, hoch: krugHoch(weg, o.weite), gross: B.schuss.krug, drehen: ruhig ? 0 : (zeit * 9 + o.id) % rund }); } });
      } else if (o.art === 'mose') {
        const da = eins((z.t + t - o.seit) / 4);
        dinge.push({ tief: y, malen: () => g.netz('welle', { x: X(x), y: Y(y), k: E * (0.55 + 0.35 * da) * B.schuss.welle, unten: drehung(o.q), alpha: Math.min(1, 0.35 + (o.weite - o.weg) * 1.2) }) });
        if (!ruhig && Math.random() < dt * 20) spritzen(x, y, 0.3, F.wasser, 1, 1.4, 0.06);
      } else dinge.push({ tief: y, malen: () => { scheibe(x, y + 0.05, 0.22 * B.schuss.hering, F.schatten); bild('hering', x, y, { px: D.hering.px, hoch: B.flughoehe, gross: B.schuss.hering, drehen: Math.atan2(RY[o.q] * B.schraeg, RX[o.q]) }); } });
    }
    z.p.forEach((p, i) => { if (sichtbar[i] && fig[i].um < 1) dinge.push({ tief: fig[i].y, malen: () => { figur(z, i, zeit); fessel(z, i); } }); });
    if (!ruhig) z.p.forEach((p, i) => { if (p.kraft && sichtbar[i] && Math.random() < dt * 6) spritzen(fig[i].x, fig[i].y, 0.4, F.wasser, 1, 1, 0.07); if (p.sprung && sichtbar[i] && Math.random() < dt * 60) spritzen(fig[i].x, fig[i].y, 0.1, [F.staub], 1, 1, 0.1); });
    wolken(z, sr, zeit, dinge);
    for (const d of imStaub.sort(hinten)) d.malen();
    sturmMalen(z, sr, zeit);
    for (const d of dinge.sort(hinten)) d.malen();

    teilchen = teilchen.filter((p) => {
      p.alt += dt; if (p.alt >= p.bis) return false;
      p.x += p.vx * dt; p.y += p.vy * dt; p.h = Math.max(0, p.h + p.vh * dt); p.vh -= 11 * dt;
      g.ring(X(p.x), Y(p.y, p.h), p.gross * E, p.gross * E, 0, 0, p.farbe, 1 - (p.alt / p.bis) * (p.alt / p.bis));
      return true;
    });
    wolkchen = wolkchen.filter((p) => { // Staub beim Einsturz
      p.alt += ms / B.stadt.wolkeMs; if (p.alt >= 1) return false; if (p.alt <= 0) return true;
      p.x += p.vx * dt; p.y += p.vy * dt; bild('sturm' + (p.m & 1), p.x, p.y, { mitte: D.sturm.hoch, gross: p.gross * (0.7 + 1.1 * Math.sqrt(p.alt)), hoch: 0.7 * p.alt, alpha: 0.9 * (1 - p.alt * p.alt), spiegeln: p.m % 4 > 1 }); return true;
    });
    knalle = knalle.filter((k) => { k.alt += ms / B.dauer.knallMs; if (k.alt >= 1) return false; knallMalen(k); return true; });
    kruemel = kruemel.filter((p) => {
      p.alt += ms / B.dauer.zerfallMs; if (p.alt >= 1) return false;
      p.x += p.vx * dt; p.y += p.vy * dt;
      bild('manna', p.x, p.y, { hoch: p.hoch + 1.2 * p.alt, gross: B.leben.gross * (1 + 0.9 * p.alt), alpha: 1 - p.alt * p.alt });
      return true;
    });
    z.p.forEach((p, i) => { if (!p.platz && sichtbar[i]) schild(z, i, du, zeit); });
    if (lebe) wegweiser(z);
    g.fertig();
  }
  return { messen, schaerfe, neu, ereignis, zeichnen, konfetti, unterKnopf, aufraeumen: g.aufraeumen, get verloren() { return g.verloren; } };
}
