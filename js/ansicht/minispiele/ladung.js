// ANSICHT: Minispiel „Ladung über Bord!“ (Event Jona und der große Fisch, ab 1.33.0, Wunsch Lukas 30.12.2026). Das Schiff schaukelt
// im Sturm, aus dem Laderaum kommen Kisten an Deck (Jona 1,5: „Sie warfen die Ladung ins Meer“). Kiste greifen und über die
// Reling werfen = Treffer. Fässer sind der Proviant: Die bleiben an Bord und werden nach ein paar Sekunden verstaut – wer eins
// rüberwirft, verliert ein Leben. Stehen zu viele Kisten an Deck, kracht eine Welle drüber (ein Leben weg). Jona schläft unten
// in der Luke. Rahmen: js/ansicht/minispiel.js, Regeln: js/logik/minispiele.js, Farben/Maße: design/minispiele.js (LADUNG),
// Werte: event.ladung, Texte: eventTexte(event).ladung.
import { LADUNG as D } from '../../../design/minispiele.js';
import { spielTempo, rutschen, ueberladen } from '../../logik/minispiele.js';
import { minispielOeffnen, bildMitte, zwischen } from '../minispiel.js';

const TAU = Math.PI * 2;

function bauen(r) {
  const W = r.W, T = r.T;
  let teile, gegriffen, fliegen, naechstesAb, neigung, blitz, naechsterBlitz, regen = [], wach = 0;
  const schiffB = () => D.schiffB * r.br;
  const halb = () => schiffB() * D.deckBreite / 2;
  const mitte = () => ({ x: r.br / 2, y: r.ho * D.deckY + (r.ruhig ? 0 : Math.sin(r.uhr * 1.3) * 6) });
  const groesse = (t) => (t.art === 'fass' ? D.fassB : D.kisteB) * r.br;
  // Ort eines Teils an Deck (x −1 … 1) in der Fläche; hoch = Abstand über dem Deck in px
  function welt(x, hoch = 0) {
    const m = mitte(), c = Math.cos(neigung), s = Math.sin(neigung), lx = x * halb(), ly = -hoch;
    return { x: m.x + lx * c - ly * s, y: m.y + lx * s + ly * c };
  }
  function messen() {
    regen = Array.from({ length: 60 }, () => ({ x: Math.random() * r.br, y: Math.random() * r.ho, l: 10 + Math.random() * 14 }));
  }
  function neu() {
    teile = []; gegriffen = null; fliegen = []; naechstesAb = r.uhr + 0.6; neigung = 0; blitz = 0; naechsterBlitz = r.uhr + zwischen(D.blitzAlleSek); wach = 0;
    if (!regen.length) messen();
  }
  function neuesTeil(tempo) {
    const art = Math.random() < tempo.fass ? 'fass' : 'kiste';
    teiles: for (let v = 0; v < 6; v++) {
      const x = zwischen([-0.7, 0.7]);
      for (const t of teile) if (Math.abs(t.x - x) < 0.18 && t.fall > 0) continue teiles;
      teile.push({ art, x, v: 0, fall: r.ho * 0.4, vf: 0, ab: r.uhr, dreh: zwischen([-0.3, 0.3]) });
      return;
    }
  }
  function schritt(dt) {
    const tempo = spielTempo(W, r.lauf.treffer);
    neigung = r.ruhig ? Math.sin(r.uhr * 0.9) * tempo.neigung * 0.5 : Math.sin(r.uhr * 0.9) * tempo.neigung + Math.sin(r.uhr * 2.3) * tempo.neigung * 0.25;
    if (r.zustand === 'spielt' && r.uhr >= naechstesAb) { neuesTeil(tempo); naechstesAb = r.uhr + tempo.abstand * zwischen([0.8, 1.2]); }
    if (r.uhr >= naechsterBlitz) { blitz = r.uhr; naechsterBlitz = r.uhr + zwischen(D.blitzAlleSek); }
    for (let i = teile.length - 1; i >= 0; i--) {
      const t = teile[i];
      if (t === gegriffen?.t) continue;
      if (t.fall > 0) { t.vf += W.schwere * r.ho * dt; t.fall = Math.max(0, t.fall - t.vf * dt); if (!t.fall) { t.ab = r.uhr; r.streuen(welt(t.x).x, welt(t.x).y, 4, D.holz, 0.4); } continue; }
      const o = rutschen(t.x, t.v, neigung, dt, W); t.x = o.x; t.v = o.v;
      t.dreh *= Math.max(0, 1 - dt * 4);
      if (t.art === 'fass' && r.uhr - t.ab > W.fassSek) { // verstaut
        teile.splice(i, 1);
        const p = welt(t.x, groesse(t) / 2); r.plopp(T.verstaut, p.x, p.y - 30, 'leise');
      }
    }
    // Zu viele Kisten an Deck? Welle kracht drüber, die älteste Kiste geht mit (ohne Treffer)
    const kisten = teile.filter((t) => t.art === 'kiste' && !t.fall && t !== gegriffen?.t);
    if (r.zustand === 'spielt' && ueberladen(kisten.length, W)) {
      const alt = kisten.sort((a, b) => a.ab - b.ab)[0], p = welt(alt.x, groesse(alt) / 2);
      teile.splice(teile.indexOf(alt), 1);
      fliegen.push({ art: alt.art, x: p.x, y: p.y, vx: (alt.x < 0 ? -1 : 1) * 220, vy: -200, dreh: 0, zaehlt: false });
      r.streuen(p.x, p.y, 18, D.splash, 1.4, 'rund');
      r.patzer(p.x, p.y, T.zuSchwer, D.splash);
    }
    for (let i = fliegen.length - 1; i >= 0; i--) {
      const f = fliegen[i];
      f.vy += W.schwere * r.ho * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.dreh += f.vx * dt * 0.01;
      if (f.y > r.ho * D.deckY + r.ho * 0.14 || f.x < -60 || f.x > r.br + 60) {
        fliegen.splice(i, 1);
        const x = Math.min(r.br - 40, Math.max(40, f.x)), y = r.ho * D.deckY + r.ho * 0.12;
        r.streuen(x, y, 12, D.splash, 1, 'rund');
        if (!f.zaehlt) continue;
        if (f.art === 'kiste') r.treffer(x, y, 1);
        else r.patzer(x, y, T.proviant, D.holz);
      }
    }
    if (gegriffen) { // gegriffenes Teil hängt am Finger
      const g = gegriffen;
      g.verlauf.push({ x: g.fx, y: g.fy, t: r.uhr });
      while (g.verlauf.length > 2 && r.uhr - g.verlauf[0].t > 0.12) g.verlauf.shift();
    }
    wach = Math.max(0, wach - dt);
  }
  function finger(art, x, y) {
    if (r.zustand !== 'spielt') { if (gegriffen) loslassen(x, y, true); return; }
    if (art === 'ab') {
      const t = teile.filter((s) => !s.fall || s.fall < 40).map((s) => ({ s, d: Math.hypot(...(() => { const p = welt(s.x, groesse(s) / 2 + s.fall); return [p.x - x, p.y - y]; })()) }))
        .filter((o) => o.d < groesse(o.s) * 0.6 + D.greifen * r.br).sort((a, b) => a.d - b.d)[0];
      if (t) { t.s.fall = 0; gegriffen = { t: t.s, fx: x, fy: y, verlauf: [{ x, y, t: r.uhr }] }; r.klang('tipp'); }
      return;
    }
    if (!gegriffen) return;
    gegriffen.fx = x; gegriffen.fy = y;
    if (art === 'auf') loslassen(x, y);
  }
  // Loslassen: schnell genug geworfen oder über die Reling gezogen → fliegt über Bord; sonst zurück aufs Deck
  function loslassen(x, y, still = false) {
    const g = gegriffen, t = g.t, a = g.verlauf[0], dtz = Math.max(0.016, r.uhr - a.t);
    gegriffen = null;
    const vx = (x - a.x) / dtz, vy = (y - a.y) / dtz, m = mitte();
    const lx = ((x - m.x) * Math.cos(neigung) + (y - m.y) * Math.sin(neigung)) / halb();
    const raus = !still && (Math.abs(vx) > D.wurfMin || Math.abs(lx) > 1.02);
    if (!raus) { t.x = Math.max(-0.95, Math.min(0.95, lx)); t.v = 0; t.fall = Math.max(0, Math.min(r.ho * 0.3, (m.y - y) - groesse(t) / 2)); t.vf = 0; return; }
    teile.splice(teile.indexOf(t), 1);
    const seite = Math.sign(Math.abs(vx) > 60 ? vx : lx || 1);
    fliegen.push({ art: t.art, x, y, vx: seite * Math.max(Math.abs(vx) * 0.7, D.wurfMin), vy: Math.min(vy * 0.5, -160), dreh: 0, zaehlt: true });
    if (t.art === 'fass') wach = 1.2;
  }

  // ---------- Malen ----------
  function himmel(c) {
    const H = D.himmel, g = c.createLinearGradient(0, 0, 0, r.ho * D.deckY);
    g.addColorStop(0, H[0]); g.addColorStop(0.6, H[1]); g.addColorStop(1, H[2]);
    c.fillStyle = g; c.fillRect(0, 0, r.br, r.ho);
    for (let i = 0; i < 4; i++) {
      const x = ((r.uhr * (14 + i * 5) + i * 200) % (r.br + 300)) - 150, y = r.kopfUnten + 20 + i * r.ho * 0.06;
      c.fillStyle = i % 2 ? D.wolke : D.wolkeHell;
      c.beginPath(); c.ellipse(x, y, 90, 22, 0, 0, TAU); c.ellipse(x - 40, y - 10, 46, 22, 0, 0, TAU); c.ellipse(x + 34, y - 14, 50, 26, 0, 0, TAU); c.fill();
    }
  }
  function meer(c, vorn) {
    const basis = r.ho * D.deckY + (vorn ? r.ho * 0.1 : r.ho * 0.03), M = D.meer;
    const g = c.createLinearGradient(0, basis - 30, 0, r.ho);
    g.addColorStop(0, M[0]); g.addColorStop(0.5, M[1]); g.addColorStop(1, M[2]);
    c.fillStyle = g; c.beginPath(); c.moveTo(0, r.ho);
    const hoch = vorn ? 16 : 24, w = vorn ? 3.2 : 2.2, sp = vorn ? 2.2 : 1.4;
    const welle = (x) => basis - Math.sin(x / r.br * TAU * w / 2 + r.uhr * sp) * hoch - Math.sin(x / r.br * TAU * 1.3 - r.uhr) * hoch * 0.4;
    for (let x = 0; x <= r.br + 10; x += 10) c.lineTo(x, welle(x));
    c.lineTo(r.br, r.ho); c.fill();
    c.strokeStyle = D.gischt; c.lineWidth = vorn ? 3 : 2; c.beginPath();
    for (let x = 0; x <= r.br + 10; x += 10) (x ? c.lineTo(x, welle(x)) : c.moveTo(x, welle(x)));
    c.stroke();
  }
  function schiff(c) {
    const m = mitte(), b = r.B.schiff;
    if (!b) return;
    const w = schiffB(), h = w * b.height / b.width;
    c.save(); c.translate(m.x, m.y); c.rotate(neigung);
    c.drawImage(b, -w / 2, -D.deckHoehe * h, w, h);
    // Jona schläft in der Luke (Zzz), wird kurz wach, wenn ein Fass über Bord geht
    const jw = D.jonaB * r.br, jh = r.B.jona ? jw * r.B.jona.height / r.B.jona.width : jw, unten = (D.jonaUnten - D.deckHoehe) * h;
    if (r.B.jona) c.drawImage(r.B.jona, D.lukeX * halb() - jw / 2, unten - jh, jw, jh);
    c.restore();
    if (!wach && !r.ruhig) {
      const p = welt(D.lukeX, jh * 0.8 - unten);
      c.fillStyle = D.zzz; c.font = D.zzzSchrift(Math.round(r.br * D.zzzGroesse));
      for (let i = 0; i < 3; i++) { const k = (r.uhr * 0.6 + i / 3) % 1; c.globalAlpha = 1 - k; c.fillText('z', p.x + 10 + k * 26, p.y - k * 46); }
      c.globalAlpha = 1;
    }
  }
  function teil(c, t, p, dreh) {
    bildMitte(c, t.art === 'fass' ? r.B.fass : r.B.kiste, p.x, p.y, groesse(t), dreh);
    if (t.art === 'fass' && !t.fall && t !== gegriffen?.t) { // Ring: gleich verstaut
      const rest = Math.max(0, 1 - (r.uhr - t.ab) / W.fassSek);
      c.strokeStyle = D.ring; c.lineWidth = 3;
      c.beginPath(); c.arc(p.x, p.y - groesse(t) * 0.75, 7, -Math.PI / 2, -Math.PI / 2 + rest * TAU); c.stroke();
    }
  }
  function malen(c) {
    himmel(c);
    if (blitz && r.uhr - blitz < D.blitzMs / 1000 && !r.ruhig) { c.fillStyle = D.blitz; c.fillRect(0, 0, r.br, r.ho); }
    meer(c, false);
    schiff(c);
    for (const t of teile) {
      if (t === gegriffen?.t) continue;
      const p = welt(t.x, groesse(t) / 2 + t.fall);
      teil(c, t, p, neigung + t.dreh);
    }
    for (const f of fliegen) bildMitte(c, f.art === 'fass' ? r.B.fass : r.B.kiste, f.x, f.y, groesse(f), f.dreh);
    meer(c, true);
    if (gegriffen) teil(c, gegriffen.t, { x: gegriffen.fx, y: gegriffen.fy - 10 }, Math.sin(r.uhr * 9) * 0.08);
    c.strokeStyle = D.regen; c.lineWidth = 1.5; c.beginPath();
    const zeit = r.ruhig ? 0 : r.uhr; // weniger Bewegung: Regen steht
    for (const d of regen) { const y = (d.y + zeit * 900) % r.ho, x = (d.x + zeit * 120) % r.br; c.moveTo(x, y); c.lineTo(x - 4, y + d.l); }
    c.stroke();
    r.faktorBei(r.br / 2 - 40, r.ho * 0.86);
  }
  return {
    bilder: D.bilder(r.ev.bilder), neu, schritt, malen, finger, messen,
    test: () => ({
      teile: () => teile.filter((t) => !t.fall).map((t) => { const p = welt(t.x, groesse(t) / 2); return { art: t.art, x: p.x / r.br, y: p.y / r.ho }; }),
    }),
  };
}

export const ladungOeffnen = (ebene, daten, aktionen) => minispielOeffnen(ebene, { ...daten, art: 'ladung' }, aktionen, bauen);
