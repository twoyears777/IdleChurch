// ANSICHT: Minispiel „Tauch ab!“ (Event Jona und der große Fisch, ab 1.33.0, Wunsch Lukas 30.12.2026). Der große Fisch von der
// Seite unter Wasser: Finger halten = abtauchen, loslassen = nach oben treiben. Fischschwärme fressen (jeder Fisch zählt),
// Netzen, Felsen und Quallen ausweichen (ein Leben weg, kurz unverwundbar). Ein verpasster Fisch kostet nur die Combo.
// Rahmen: js/ansicht/minispiel.js, Regeln: js/logik/minispiele.js, Farben/Maße: design/minispiele.js (TAUCHEN),
// Werte: event.tauchen, Texte: eventTexte(event).tauchen.
import { TAUCHEN as D } from '../../../design/minispiele.js';
import { spielTempo, tauchen, rechteckeUeberlappen } from '../../logik/minispiele.js';
import { minispielOeffnen, bildMitte, bildUnten, zwischen, waehlen } from '../minispiel.js';

const TAU = Math.PI * 2;

function bauen(r) {
  const W = r.W, T = r.T;
  let wal, dinge, halten, naechstesAb, getroffen, blasen, weg, lichter = [];
  const oben = () => Math.max(r.kopfUnten + 30, r.ho * D.oben), unten = () => r.ho * D.unten;
  const walY = () => oben() + wal.y * (unten() - oben());
  const walB = () => D.walB * r.br, walH = () => (r.B.wal ? walB() * r.B.wal.height / r.B.wal.width : walB() * 0.5);

  function messen() { lichter = Array.from({ length: 5 }, (_, i) => ({ x: (i + 0.5) / 5, b: zwischen([0.05, 0.1]) })); }
  function neu() {
    wal = { y: 0.4, v: 0 }; dinge = []; halten = false; naechstesAb = r.uhr + 0.8; getroffen = -99; blasen = []; weg = 0;
    if (!lichter.length) messen();
  }
  // Neues: Fischschwarm (Reihe oder Bogen) oder ein Hindernis
  function setzen(tempo) {
    const x = r.br + 60, o = oben(), u = unten();
    if (Math.random() < tempo.hindernis) {
      const art = waehlen(['netz', 'fels', 'qualle']);
      // ab 1.34.0 (Prüfung): Netz und Fels kurz hintereinander lassen immer eine Lücke (sonst unvermeidbarer Treffer)
      const gegen = dinge.filter((d) => d.art === (art === 'netz' ? 'fels' : 'netz') && x - d.x < D.walB * r.br * 2.5).reduce((m, d) => Math.max(m, d.lang), 0);
      const lang = (bereich) => Math.max(0.12 * (u - o), Math.min(zwischen(bereich) * (u - o), (1 - D.luecke) * (u - o) - gegen));
      if (art === 'netz') dinge.push({ art, x, y: o, lang: lang([0.3, 0.55]) });
      else if (art === 'fels') dinge.push({ art, x, y: u + 6, lang: lang([0.28, 0.5]) });
      else dinge.push({ art, x, y: o + zwischen([0.25, 0.8]) * (u - o), phase: Math.random() * TAU });
      return;
    }
    const n = Math.round(zwischen([2, 4.4])), y0 = o + zwischen([0.12, 0.88]) * (u - o), bogen = Math.random() < 0.5 ? zwischen([-1, 1]) * (u - o) * 0.12 : 0;
    for (let i = 0; i < n; i++) dinge.push({ art: 'fisch', x: x + i * D.fischB * r.br * 1.5, y: Math.min(u - 20, Math.max(o + 20, y0 + Math.sin(i / Math.max(1, n - 1) * Math.PI) * bogen)), phase: Math.random() * TAU });
  }
  // Trefferfläche eines Hindernisses (Rechteck, Mitte)
  function flaeche(d) {
    if (d.art === 'netz') { const b = D.netzB * r.br; return { x: d.x, y: d.y + d.lang / 2, b: b * 0.8, h: d.lang }; }
    if (d.art === 'fels') { const b = D.felsB * r.br; return { x: d.x, y: d.y - d.lang / 2, b: b * 0.7, h: d.lang }; }
    const b = D.qualleB * r.br; return { x: d.x, y: d.y + Math.sin(r.uhr * 2 + d.phase) * 14, b: b * 0.7, h: b * 0.9 };
  }
  function schritt(dt) {
    const tempo = spielTempo(W, r.lauf.treffer), tempoPx = tempo.tempo * r.br;
    const o = tauchen(wal.y, wal.v, halten && r.zustand === 'spielt', dt, W); wal.y = o.y; wal.v = o.v;
    weg += tempoPx * dt;
    if (r.zustand === 'spielt' && r.uhr >= naechstesAb) { setzen(tempo); naechstesAb = r.uhr + tempo.abstand * zwischen([0.8, 1.2]); }
    const wy = walY(), wx = D.walX * r.br, b = walB(), h = walH();
    const koerper = { x: wx, y: wy, b: b * D.koerper[0], h: h * D.koerper[1] };
    const maul = { x: wx + b * D.maul[0], y: wy + h * D.maul[1], r: b * D.maul[2] };
    for (let i = dinge.length - 1; i >= 0; i--) {
      const d = dinge[i];
      d.x -= tempoPx * dt;
      if (d.x < -120) {
        dinge.splice(i, 1);
        if (d.art === 'fisch' && r.zustand === 'spielt') r.komboWeg(40, d.y, '');
        continue;
      }
      if (r.zustand !== 'spielt') continue;
      if (d.art === 'fisch') {
        const fy = d.y + Math.sin(r.uhr * 4 + d.phase) * 4;
        if (Math.hypot(d.x - maul.x, fy - maul.y) < maul.r + D.fischB * r.br * 0.3) {
          dinge.splice(i, 1);
          r.treffer(d.x, fy, 1, D.blasen);
        }
        continue;
      }
      if (r.uhr - getroffen > D.blinkenMs / 1000 && rechteckeUeberlappen(koerper, flaeche(d))) {
        getroffen = r.uhr;
        r.patzer(wx, wy, T[d.art], D.blasen);
      }
    }
    if (!r.ruhig && Math.random() < dt * (halten ? 8 : 3)) blasen.push({ x: wx + b * 0.4, y: wy - h * 0.1, t: 0 });
    for (let i = blasen.length - 1; i >= 0; i--) { const s = blasen[i]; s.t += dt; s.y -= dt * 60; s.x -= tempoPx * dt * 0.5; if (s.t > 1.4 || s.y < oben()) blasen.splice(i, 1); }
  }
  function finger(art) {
    if (art === 'ab') { halten = true; if (r.zustand === 'spielt') r.klang('tipp'); }
    if (art === 'auf') halten = false;
  }

  // ---------- Malen ----------
  function hintergrund(c) {
    const o = oben(), M = D.meer;
    const h = c.createLinearGradient(0, 0, 0, o);
    h.addColorStop(0, D.himmel[0]); h.addColorStop(1, D.himmel[2]);
    c.fillStyle = h; c.fillRect(0, 0, r.br, o);
    const g = c.createLinearGradient(0, o, 0, r.ho);
    g.addColorStop(0, M[0]); g.addColorStop(0.5, M[1]); g.addColorStop(1, M[2]);
    c.fillStyle = g; c.fillRect(0, o, r.br, r.ho - o);
    c.fillStyle = D.licht; // Lichtstrahlen von oben
    for (const l of lichter) {
      const x = ((l.x * r.br - weg * 0.15) % (r.br + 200) + r.br + 200) % (r.br + 200) - 100;
      c.beginPath(); c.moveTo(x, o); c.lineTo(x + l.b * r.br, o); c.lineTo(x + l.b * r.br * 2.5 - 60, r.ho); c.lineTo(x - 60, r.ho); c.fill();
    }
    c.strokeStyle = D.gischt; c.lineWidth = 3; c.beginPath(); // Wasseroberfläche
    for (let x = 0; x <= r.br + 10; x += 10) { const y = o - Math.sin((x + weg) / 40) * 4 - Math.sin(r.uhr * 2 + x / 90) * 3; x ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.stroke();
    const u = unten(); // Sandgrund mit Wellen, zieht mit
    c.fillStyle = D.grund; c.beginPath(); c.moveTo(0, r.ho);
    for (let x = 0; x <= r.br + 10; x += 12) c.lineTo(x, u + 8 - Math.sin((x + weg) / 70) * 6);
    c.lineTo(r.br, r.ho); c.fill();
    c.fillStyle = D.grundDunkel;
    for (let i = 0; i < 8; i++) { const x = ((i * 97 - weg) % r.br + r.br) % r.br; c.beginPath(); c.ellipse(x, u + 22 + (i % 3) * 8, 6, 3, 0, 0, TAU); c.fill(); }
  }
  function ding(c, d) {
    if (d.art === 'fisch') { bildMitte(c, r.B.fisch, d.x, d.y + Math.sin(r.uhr * 4 + d.phase) * 4, D.fischB * r.br, 0, true); return; }
    if (d.art === 'netz') {
      const b = D.netzB * r.br, bild = r.B.netz;
      c.strokeStyle = D.seil; c.lineWidth = 2; c.beginPath(); c.moveTo(d.x, 0); c.lineTo(d.x, d.y); c.stroke();
      if (bild) c.drawImage(bild, d.x - b / 2, d.y, b, d.lang);
      return;
    }
    if (d.art === 'fels') { const b = D.felsB * r.br; if (r.B.fels) c.drawImage(r.B.fels, d.x - b / 2, d.y - d.lang, b, d.lang); return; }
    bildMitte(c, r.B.qualle, d.x, d.y + Math.sin(r.uhr * 2 + d.phase) * 14, D.qualleB * r.br);
  }
  function malen(c) {
    hintergrund(c);
    for (const d of dinge) ding(c, d);
    c.fillStyle = D.blase;
    for (const s of blasen) { c.globalAlpha = 1 - s.t / 1.4; c.beginPath(); c.arc(s.x, s.y, 3 + s.t * 3, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
    const wy = walY(), wx = D.walX * r.br, blinkt = r.uhr - getroffen < D.blinkenMs / 1000 && Math.floor(r.uhr * 10) % 2;
    if (!blinkt) bildUnten(c, r.B.wal, wx, wy + walH() / 2, walB(), false, r.ruhig ? 0 : Math.max(-0.35, Math.min(0.35, wal.v * 0.35)));
    r.faktorBei(wx - 30, wy - walH() - 30);
  }
  return {
    bilder: D.bilder(r.ev.bilder), neu, schritt, malen, finger, messen,
    test: () => ({ wal: () => ({ y: walY() / r.ho }), dinge: () => dinge.map((d) => ({ art: d.art, x: d.x / r.br, y: d.y / r.ho })) }),
  };
}

export const tauchenOeffnen = (ebene, daten, aktionen) => minispielOeffnen(ebene, { ...daten, art: 'tauchen' }, aktionen, bauen);
