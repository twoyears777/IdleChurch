// ANSICHT: Minispiel „Brot brechen“ (Event Die Speisung der 5000, ab 1.33.0, Wunsch Lukas 30.12.2026). Vor dem See fliegen Brote
// hoch. Mit dem Finger wischen bricht sie: aus einem Brot werden zwei Hälften, aus jeder Hälfte zwei Viertel – jedes Brechen zählt.
// Fische geben doppelt, Steine nicht treffen (Matthäus 7,9). Fällt ein ganzes Brot ungebrochen runter, ist nur die Combo weg.
// Rahmen: js/ansicht/minispiel.js, Regeln: js/logik/minispiele.js, Farben/Maße: design/minispiele.js (BROT), Werte: event.brot,
// Texte: eventTexte(event).brot.
import { BROT as D } from '../../../design/minispiele.js';
import { spielTempo, streckeTrifftKreis, brichtNoch, brechen } from '../../logik/minispiele.js';
import { minispielOeffnen, zwischen } from '../minispiel.js';

const TAU = Math.PI * 2;

function bauen(r) {
  const W = r.W, T = r.T;
  let teile, spur, naechstesAb, wellen = 0;
  const breite = (t) => (t.art === 'fisch' ? D.fischB : t.art === 'stein' ? D.steinB : D.laibB) * r.br * (t.gen ? (t.bis - t.von) : 1);
  const radius = (t) => breite(t) * D.trefferRand;

  function neu() { teile = []; spur = []; naechstesAb = r.uhr + 0.5; }
  // Ein Teil fliegt von unten hoch: Wurf in einem Bogen, so dass der Gipfel unter dem Kopf bleibt
  function werfen(art, tempo) {
    const x = r.br * zwischen([0.18, 0.82]), gipfel = zwischen([Math.max(r.kopfUnten + 90, r.ho * 0.22), r.ho * 0.42]);
    const g = W.schwere * r.ho, vy = -Math.sqrt(2 * g * (r.ho + 40 - gipfel));
    const vx = (r.br / 2 - x) * zwischen([0.3, 0.8]) + zwischen([-30, 30]);
    teile.push({ art, gen: 0, von: 0, bis: 1, x, y: r.ho + 40, vx: vx * tempo.tempo, vy: vy * tempo.tempo, g: g * tempo.tempo * tempo.tempo, dreh: Math.random() * TAU, vd: zwischen([-3, 3]), seite: 0, aus: false });
  }
  function schritt(dt) {
    const tempo = spielTempo(W, r.lauf.treffer);
    if (r.zustand === 'spielt' && r.uhr >= naechstesAb) {
      const n = Math.random() < tempo.doppelt ? 2 : 1;
      for (let i = 0; i < n; i++) werfen(Math.random() < tempo.stein ? 'stein' : Math.random() < W.fisch ? 'fisch' : 'laib', tempo);
      naechstesAb = r.uhr + tempo.abstand * zwischen([0.8, 1.2]);
    }
    for (let i = teile.length - 1; i >= 0; i--) {
      const t = teile[i];
      t.vy += t.g * dt; t.x += t.vx * dt; t.y += t.vy * dt; t.dreh += t.vd * dt;
      if (t.y > r.ho + 80 && t.vy > 0) {
        teile.splice(i, 1);
        if (!t.aus && t.gen === 0 && t.art !== 'stein' && r.zustand === 'spielt') r.komboWeg(t.x, r.ho - 60, T.runter);
      }
    }
    for (let i = spur.length - 1; i >= 0; i--) if (r.uhr - spur[i].t > D.spurSek) spur.splice(i, 1);
    wellen += dt;
  }
  // Wischen: jede Strecke des Fingers prüft alle Teile
  function finger(art, x, y) {
    if (art === 'ab') { spur = [{ x, y, t: r.uhr }]; return; }
    if (art !== 'zug' || r.zustand !== 'spielt') return;
    const a = spur[spur.length - 1] || { x, y }, b = { x, y };
    spur.push({ x, y, t: r.uhr });
    if (Math.hypot(b.x - a.x, b.y - a.y) < 4) return;
    for (const t of [...teile]) {
      if (t.aus || !streckeTrifftKreis(a, b, t, radius(t))) continue;
      if (t.art === 'stein') {
        t.aus = true; t.vy = Math.min(t.vy, 0) - 120; t.vd = 12;
        r.streuen(t.x, t.y, 10, D.steinSplitter, 0.8);
        r.patzer(t.x, t.y, T.stein, D.steinSplitter);
        continue;
      }
      if (t.art === 'fisch') {
        teile.splice(teile.indexOf(t), 1);
        r.streuen(t.x, t.y, 14, D.fischSchuppen, 1, 'rund');
        if (r.treffer(t.x, t.y, 2, D.fischSchuppen)) r.plopp(T.fisch, t.x, t.y - 90, 'perfekt');
        continue;
      }
      if (!brichtNoch(t, W.teilen)) continue;
      teile.splice(teile.indexOf(t), 1);
      const w = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2;
      for (const h of brechen(t)) {
        const k = h.seite;
        teile.push({ ...h, x: t.x + Math.cos(w) * k * 10, y: t.y + Math.sin(w) * k * 10, vx: t.vx * 0.6 + Math.cos(w) * k * 90, vy: Math.min(t.vy, 0) * 0.5 - 140, vd: k * zwischen([2, 5]), dreh: t.dreh });
      }
      r.streuen(t.x, t.y, 10, D.krumen, 0.7);
      r.treffer(t.x, t.y, 1, D.krumen);
    }
  }

  // ---------- Malen ----------
  function hintergrund(c) {
    const H = D.himmel, g = c.createLinearGradient(0, 0, 0, r.ho * 0.5);
    g.addColorStop(0, H[2]); g.addColorStop(0.6, H[1]); g.addColorStop(1, H[0]);
    c.fillStyle = g; c.fillRect(0, 0, r.br, r.ho);
    for (let i = 0; i < 3; i++) {
      const x = ((r.uhr * (6 + i * 2) + i * 240) % (r.br + 240)) - 120, y = r.kopfUnten + 30 + i * r.ho * 0.06;
      c.fillStyle = D.wolke; c.beginPath(); c.ellipse(x, y, 44, 12, 0, 0, TAU); c.ellipse(x - 18, y - 6, 20, 12, 0, 0, TAU); c.ellipse(x + 14, y - 8, 24, 14, 0, 0, TAU); c.fill();
    }
    // See mit Glitzern, dahinter Hügel, vorne der Blumenhang
    const seeY = r.ho * 0.5, s = c.createLinearGradient(0, seeY, 0, r.ho * 0.68);
    s.addColorStop(0, D.see[0]); s.addColorStop(1, D.see[1]);
    c.fillStyle = D.hang[2]; c.beginPath(); c.moveTo(0, seeY);
    for (let x = 0; x <= r.br + 10; x += 14) c.lineTo(x, seeY - 18 - Math.sin(x / r.br * 4 + 1) * 12);
    c.lineTo(r.br, seeY); c.fill();
    c.fillStyle = s; c.fillRect(0, seeY, r.br, r.ho * 0.2);
    c.strokeStyle = D.seeGlanz; c.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      const x = (i * 97 + Math.sin(wellen * 0.8 + i) * 14) % r.br, y = seeY + 12 + (i % 4) * r.ho * 0.035;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + 18, y); c.stroke();
    }
    c.fillStyle = D.hang[0]; c.beginPath(); c.moveTo(0, r.ho);
    for (let x = 0; x <= r.br + 10; x += 14) c.lineTo(x, r.ho * 0.68 - Math.sin(x / r.br * 3 + 0.4) * 16);
    c.lineTo(r.br, r.ho); c.fill();
    for (let i = 0; i < 40; i++) {
      const x = (i * 53.7) % r.br, y = r.ho * 0.72 + ((i * 37) % 100) / 100 * r.ho * 0.26;
      c.fillStyle = D.blumen[i % D.blumen.length]; c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill();
    }
  }
  function teil(c, t) {
    const b = t.art === 'fisch' ? r.B.fisch : t.art === 'stein' ? r.B.stein : r.B.laib;
    if (!b) return;
    const w = (t.art === 'fisch' ? D.fischB : t.art === 'stein' ? D.steinB : D.laibB) * r.br, h = w * b.height / b.width;
    c.save(); c.translate(t.x, t.y); c.rotate(t.dreh);
    if (t.aus) c.globalAlpha = 0.6;
    if (t.gen) { // nur den eigenen Streifen des Brots zeigen, Bruchkanten zackig; Mitte des Streifens = Ort des Teils
      const l = -w / 2 + t.von * w, rr = -w / 2 + t.bis * w, zack = (x, innen, i) => x + (innen ? (i % 2 ? 4 : -3) : 0);
      c.translate(-(l + rr) / 2, 0);
      c.beginPath(); c.moveTo(l, -h); c.lineTo(rr, -h);
      for (let i = 0; i <= 6; i++) c.lineTo(zack(rr, t.bis < 1, i), -h / 2 + (i / 6) * h);
      c.lineTo(rr, h); c.lineTo(l, h);
      for (let i = 6; i >= 0; i--) c.lineTo(zack(l, t.von > 0, i + 1), -h / 2 + (i / 6) * h);
      c.closePath(); c.clip();
    }
    c.drawImage(b, -w / 2, -h / 2, w, h);
    c.restore();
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
    for (const t of teile) teil(c, t);
    wischSpur(c);
    r.faktorBei(r.br / 2 - 40, r.ho * 0.8);
  }
  return {
    bilder: D.bilder(r.ev.bilder), neu, schritt, malen, finger,
    test: () => ({ teile: () => teile.filter((t) => !t.aus).map((t) => ({ art: t.art, gen: t.gen, x: t.x / r.br, y: t.y / r.ho })) }),
  };
}

export const brotOeffnen = (ebene, daten, aktionen) => minispielOeffnen(ebene, { ...daten, art: 'brot' }, aktionen, bauen);
