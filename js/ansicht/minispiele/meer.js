// ANSICHT: Minispiel „Teil das Meer!“ (Event Durchs Rote Meer, ab 1.34.0, Wunsch Lukas 30.12.2026: drei weitere Events). Nacht am
// geteilten Meer: In der Mitte der trockene Weg, auf dem die Leute hinter Mose durchziehen, links und rechts die Wasserwände. Aus den
// Wänden wölben sich Wellen zum Weg; nach außen wischen drückt sie zurück (große Wellen brauchen zwei Wische). Fische in der Welle
// zählen doppelt. Erreicht eine Welle den Weg, gibt’s nasse Füße (ein Leben weg).
// Rahmen: js/ansicht/minispiel.js, Regeln: js/logik/minispiele.js, Farben/Maße: design/minispiele.js (MEER), Werte: event.meer,
// Texte: eventTexte(event).meer.
import { MEER as D } from '../../../design/minispiele.js';
import { spielTempo, streckeTrifftKreis, wischRichtung, welleZurueck } from '../../logik/minispiele.js';
import { minispielOeffnen, bildMitte, bildUnten, zwischen } from '../minispiel.js';

const TAU = Math.PI * 2;

function bauen(r) {
  const W = r.W, T = r.T;
  let wellen, naechstesAb, leute, naechsteLeute, wisch, spur, sterne = [];
  const oben = () => Math.max(r.kopfUnten + 40, r.ho * D.oben), unten = () => r.ho * D.unten;
  const wandX = (seite) => (seite < 0 ? D.wand * r.br : r.br * (1 - D.wand));
  const wegX = (seite) => r.br * (0.5 + seite * D.weg / 2);
  const groesse = (w) => D.welleB * r.br * (w.gross ? D.grossB : 1);
  // Spitze der Welle (Richtung Weg) und Mitte des Bilds
  const spitze = (w) => wandX(w.seite) + (wegX(w.seite) - wandX(w.seite)) * w.p;
  const mitte = (w) => ({ x: spitze(w) + w.seite * groesse(w) * 0.42, y: w.y }); // Bild hinter der Spitze (ab 1.34.0, Prüfung: lag vorher fast eine Bildbreite davor)

  function messen() { sterne = Array.from({ length: 30 }, () => ({ x: Math.random(), y: Math.random(), r: zwischen([0.6, 1.6]), p: Math.random() * TAU })); }
  function neu() {
    if (!sterne.length) messen();
    wellen = []; naechstesAb = r.uhr + 0.8; leute = []; naechsteLeute = r.uhr; wisch = null; spur = [];
  }
  function setzen(tempo) {
    const seite = Math.random() < 0.5 ? -1 : 1, o = oben() + 40, u = unten() - 90;
    const frei = (y) => !wellen.some((w) => w.seite === seite && Math.abs(w.y - y) < D.welleB * r.br * 0.7 && !w.zurueck);
    let y = zwischen([o, u]);
    for (let k = 0; k < 6 && !frei(y); k++) y = zwischen([o, u]);
    if (!frei(y)) return;
    wellen.push({ seite, y, p: 0, gross: Math.random() < tempo.gross, fisch: Math.random() < W.fisch, zurueck: null, phase: Math.random() * TAU });
  }
  function schritt(dt) {
    const tempo = spielTempo(W, r.lauf.treffer), strecke = wegX(-1) - wandX(-1); // Wand → Weg in px
    if (r.zustand === 'spielt' && r.uhr >= naechstesAb) { setzen(tempo); naechstesAb = r.uhr + tempo.abstand * zwischen([0.8, 1.2]); }
    for (let i = wellen.length - 1; i >= 0; i--) {
      const w = wellen[i];
      if (w.zurueck !== null) { w.zurueck += dt; w.p = Math.max(-0.6, w.p - dt / D.zurueckSek); if (w.zurueck > D.zurueckSek) wellen.splice(i, 1); continue; }
      if (r.zustand !== 'spielt') continue;
      w.p += tempo.tempo * r.br / strecke * dt;
      if (w.p >= 1) {
        wellen.splice(i, 1);
        r.streuen(wegX(w.seite), w.y, 16, D.tropfen, 1.1, 'rund');
        r.patzer(wegX(w.seite), w.y, T.nass, D.tropfen);
      }
    }
    if (r.uhr >= naechsteLeute) { leute.push({ t: 0, x: zwischen([-0.25, 0.25]) }); naechsteLeute = r.uhr + D.leuteSek * zwischen([0.35, 0.6]); }
    for (let i = leute.length - 1; i >= 0; i--) { leute[i].t += dt / D.leuteSek; if (leute[i].t > 1) leute.splice(i, 1); }
    for (let i = spur.length - 1; i >= 0; i--) if (r.uhr - spur[i].t > D.spurSek) spur.splice(i, 1);
  }
  function finger(art, x, y) {
    if (art === 'ab') { wisch = { x, y, getroffen: new Set() }; spur = [{ x, y, t: r.uhr }]; return; }
    if (art === 'auf') { wisch = null; return; }
    if (art !== 'zug' || !wisch || r.zustand !== 'spielt') return;
    const a = spur[spur.length - 1] || { x, y }, b = { x, y };
    spur.push({ x, y, t: r.uhr });
    const richtung = wischRichtung(x - wisch.x, y - wisch.y, W.wisch * r.br);
    if (!richtung) return;
    for (const w of wellen) {
      if (w.zurueck !== null || wisch.getroffen.has(w) || !welleZurueck(w.seite, richtung)) continue;
      const m = mitte(w);
      if (!streckeTrifftKreis(a, b, m, groesse(w) * D.trefferRand) && !streckeTrifftKreis(wisch, b, m, groesse(w) * D.trefferRand)) continue;
      wisch.getroffen.add(w);
      r.streuen(m.x, m.y, 10, D.tropfen, 0.8, 'rund');
      if (w.gross) { w.gross = false; w.p = Math.max(0, w.p - 0.45); r.plopp(T.gross, m.x, m.y - 60, ''); continue; }
      w.zurueck = 0;
      const e = r.treffer(m.x, m.y, w.fisch ? 2 : 1);
      if (e && w.fisch) r.plopp(T.fisch, m.x, m.y - 80, 'perfekt');
      else if (e) r.plopp(T.zurueck, m.x, m.y - 80, '');
    }
  }

  // ---------- Malen ----------
  function hintergrund(c) {
    const o = oben(), H = D.himmel, g = c.createLinearGradient(0, 0, 0, o);
    g.addColorStop(0, H[0]); g.addColorStop(1, H[2]);
    c.fillStyle = g; c.fillRect(0, 0, r.br, o);
    c.fillStyle = D.sterne;
    for (const s of sterne) { c.globalAlpha = r.ruhig ? 0.8 : 0.5 + 0.5 * Math.sin(r.uhr * 1.3 + s.p); c.beginPath(); c.arc(s.x * r.br, s.y * o, s.r, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
    const s = c.createLinearGradient(0, o, 0, r.ho); // Meeresboden: Sand, in der Mitte der Weg
    s.addColorStop(0, D.sand[2]); s.addColorStop(0.3, D.sand[1]); s.addColorStop(1, D.sand[0]);
    c.fillStyle = s; c.fillRect(0, o, r.br, r.ho - o);
    c.fillStyle = D.wegFarbe; c.fillRect(wegX(-1), o, wegX(1) - wegX(-1), r.ho - o);
    for (const seite of [-1, 1]) { // Wasserwände mit Schaumkante
      const x0 = seite < 0 ? 0 : r.br, x1 = wandX(seite), m = c.createLinearGradient(x0, 0, x1, 0);
      m.addColorStop(0, D.meer[2]); m.addColorStop(0.6, D.meer[1]); m.addColorStop(1, D.meer[0]);
      c.fillStyle = m; c.beginPath(); c.moveTo(x0, o - 30);
      for (let y = o - 30; y <= r.ho + 10; y += 12) c.lineTo(x1 + seite * Math.sin(y / 30 + r.uhr * 2) * 5, y);
      c.lineTo(x0, r.ho); c.fill();
      c.strokeStyle = D.gischt; c.lineWidth = 4; c.beginPath();
      for (let y = o - 30; y <= r.ho + 10; y += 12) { const x = x1 + seite * Math.sin(y / 30 + r.uhr * 2) * 5; y > o - 30 ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.stroke();
    }
  }
  function welleMalen(c, w) {
    const m = mitte(w), g = groesse(w), wackeln = r.ruhig ? 0 : Math.sin(r.uhr * 5 + w.phase) * 0.04;
    c.globalAlpha = w.zurueck !== null ? Math.max(0, 1 - w.zurueck / D.zurueckSek) : 1;
    bildMitte(c, r.B.welle, m.x, m.y, g, wackeln, w.seite > 0);
    if (w.fisch) bildMitte(c, r.B.fisch, m.x + w.seite * g * 0.1, m.y - g * 0.32 + (r.ruhig ? 0 : Math.sin(r.uhr * 6 + w.phase) * 6), D.fischB * r.br, 0, w.seite > 0); // Fisch-Bild schaut nach rechts: springt immer Richtung Weg
    c.globalAlpha = 1;
  }
  function wischSpur(c) {
    if (spur.length < 2) return;
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (const [farbe, dicke] of [[D.spurRand, 14], [D.spur, 6]]) {
      c.strokeStyle = farbe; c.lineWidth = dicke; c.beginPath();
      spur.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
      c.stroke();
    }
  }
  function malen(c) {
    hintergrund(c);
    const o = oben(), u = r.ho * D.moseY;
    for (const l of leute) { // Leute laufen den Weg hinauf und werden kleiner
      const y = u - 40 - l.t * (u - 40 - o - 20), k = 1 - l.t * 0.55;
      c.globalAlpha = Math.min(1, (1 - l.t) * 4);
      bildUnten(c, r.B.leute, r.br / 2 + l.x * D.weg * r.br * k, y, D.leuteB * r.br * k);
    }
    c.globalAlpha = 1;
    for (const w of wellen) welleMalen(c, w);
    bildUnten(c, r.B.mose, r.br / 2, u, D.moseB * r.br);
    wischSpur(c);
    r.faktorBei(r.br / 2 - 30, u - D.moseB * r.br * 1.7);
  }
  return {
    bilder: D.bilder(r.ev.bilder), neu, schritt, malen, finger, messen,
    test: () => ({ wellen: () => wellen.filter((w) => w.zurueck === null).map((w) => ({ seite: w.seite, p: w.p, gross: w.gross, x: mitte(w).x / r.br, y: w.y / r.ho })) }),
  };
}

export const meerOeffnen = (ebene, daten, aktionen) => minispielOeffnen(ebene, { ...daten, art: 'meer' }, aktionen, bauen);
