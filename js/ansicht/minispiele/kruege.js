// ANSICHT: Minispiel „Krüge füllen“ (Event Die Hochzeit zu Kana, ab 1.34.0, Wunsch Lukas 30.12.2026: drei weitere Events). Ein
// Steinkrug steht auf dem Tisch, rechts daneben der Diener mit dem Henkelkrug. Finger halten = gießen (wird immer schneller),
// loslassen, wenn das Wasser in der goldenen Linie steht: Mitte = Perfekt (zählt doppelt), sonst Gut/Knapp. Zu wenig oder zu
// viel kostet die Combo, Überlaufen ein Leben. Jeder volle Krug wird zu Wein (Johannes 2,9) und rollt weiter.
// Rahmen: js/ansicht/minispiel.js, Regeln: js/logik/minispiele.js, Farben/Maße: design/minispiele.js (KRUEGE), Werte: event.kruege,
// Texte: eventTexte(event).kruege.
import { KRUEGE as D } from '../../../design/minispiele.js';
import { spielTempo, giessen, krugWertung, krugTreffer } from '../../logik/minispiele.js';
import { minispielOeffnen, bildUnten, zwischen } from '../minispiel.js';

const TAU = Math.PI * 2;

function bauen(r) {
  const W = r.W, T = r.T;
  // phase: 'kommt' (rollt herein) → 'bereit' → 'giessen' → 'wein' (wird zu Wein) | 'geht' (rollt hinaus) → neuer Krug
  let krug, lampions = [], fuell = null;
  const krugB = () => D.krugB * r.br, krugH = () => (r.B.krug ? krugB() * r.B.krug.height / r.B.krug.width : krugB() * 1.3);
  const fuss = () => ({ x: D.krugX * r.br + (krug ? krug.dx : 0) * r.br, y: r.ho * D.krugY });
  // Höhe des Wasserspiegels für stand (0 … 1) im Krugbild bzw. auf der Fläche
  const spiegelImBild = (stand) => D.krugUnten - Math.min(1.04, stand) * (D.krugUnten - D.krugOben);
  const spiegelY = (stand) => fuss().y - krugH() + spiegelImBild(stand) * krugH();

  function messen() { lampions = Array.from({ length: 7 }, (_, i) => ({ x: (i + 0.5) / 7, f: i % D.lampion.length, p: Math.random() * TAU })); }
  function neuerKrug() {
    const t = spielTempo(W, r.lauf.treffer), halb = t.band / 2;
    krug = { stand: 0, gehalten: 0, phase: 'kommt', bis: r.uhr + D.wechselSek, dx: 1, wein: 0, fuellen: t.fuellen,
      band: { mitte: Math.min(0.97 - halb, zwischen([0.5, t.hoch])), breite: t.band } };
  }
  function neu() { if (!lampions.length) messen(); neuerKrug(); krug.phase = 'bereit'; krug.dx = 0; }
  function weg(phase, sek) { krug.phase = phase; krug.bis = r.uhr + sek; }
  function auswerten() {
    const f = fuss(), y = spiegelY(Math.min(1, krug.stand)), w = krugWertung(krug.stand, krug.band, W);
    if (w === 'ueber') { r.streuen(f.x, f.y - krugH(), 16, D.tropfen, 1.2, 'rund'); r.patzer(f.x, y, T.ueber, D.tropfen); weg('geht', D.wechselSek); return; }
    if (w === 'wenig' || w === 'viel') { r.komboWeg(f.x, y, w === 'wenig' ? T.zuWenig : T.zuViel); weg('geht', D.wechselSek); return; }
    r.plopp(T[w], f.x, y - 70, w === 'perfekt' ? 'perfekt' : '');
    r.treffer(f.x, y, krugTreffer(w), D.tropfen);
    weg('wein', D.weinSek);
  }
  function schritt(dt) {
    if (krug.phase === 'kommt') { krug.dx = Math.max(0, (krug.bis - r.uhr) / D.wechselSek); if (r.uhr >= krug.bis) { krug.phase = 'bereit'; krug.dx = 0; if (halten && r.zustand === 'spielt') losGiessen(); } }
    else if (krug.phase === 'giessen') {
      krug.gehalten += dt;
      krug.stand = giessen(krug.stand, krug.gehalten, dt, krug.fuellen, W);
      if (krug.stand > 1) auswerten(); // läuft über, auch wenn der Finger noch drauf ist
    } else if (krug.phase === 'wein') {
      krug.wein = Math.min(1, 1 - (krug.bis - r.uhr) / D.weinSek);
      if (!r.ruhig && Math.random() < dt * 14) { const f = fuss(); r.streuen(f.x + zwischen([-0.3, 0.3]) * krugB(), spiegelY(krug.stand), 1, D.weinTropfen, 0.4, 'rund'); }
      if (r.uhr >= krug.bis) { r.plopp(T.wein, fuss().x, spiegelY(krug.stand) - 40, ''); weg('geht', D.wechselSek); }
    } else if (krug.phase === 'geht') {
      krug.dx = -(1 - Math.max(0, (krug.bis - r.uhr) / D.wechselSek));
      if (r.uhr >= krug.bis) { if (r.zustand === 'spielt') neuerKrug(); else krug.phase = 'aus'; }
    }
  }
  let halten = false; // ab 1.34.0: wer schon drückt, während der Krug hereinrollt, gießt, sobald er steht
  const losGiessen = () => { krug.phase = 'giessen'; krug.gehalten = 0; r.klang('tipp'); };
  function finger(art) {
    if (art === 'ab') halten = true;
    if (art === 'auf') halten = false;
    if (r.zustand !== 'spielt') return;
    if (art === 'ab' && krug.phase === 'bereit') losGiessen();
    if (art === 'auf' && krug.phase === 'giessen') { krug.stand += W.nachlauf; auswerten(); }
  }

  // ---------- Malen ----------
  function hintergrund(c) {
    const H = D.himmel, my = r.ho * 0.5, g = c.createLinearGradient(0, 0, 0, my);
    g.addColorStop(0, H[2]); g.addColorStop(0.55, H[1]); g.addColorStop(1, H[0]);
    c.fillStyle = g; c.fillRect(0, 0, r.br, my);
    const m = c.createLinearGradient(0, my, 0, r.ho); // Hauswand und Festplatz
    m.addColorStop(0, D.mauer[0]); m.addColorStop(0.4, D.mauer[1]); m.addColorStop(0.41, D.boden[0]); m.addColorStop(1, D.boden[1]);
    c.fillStyle = m; c.fillRect(0, my - 40, r.br, r.ho - my + 40);
    const ly = r.kopfUnten + 34; // Lampions an einer Schnur
    c.strokeStyle = D.schnur; c.lineWidth = 2; c.beginPath(); c.moveTo(0, ly - 10);
    c.quadraticCurveTo(r.br / 2, ly + 30, r.br, ly - 10); c.stroke();
    for (const l of lampions) {
      const x = l.x * r.br, y = ly - 10 + 4 * 40 * l.x * (1 - l.x) + (r.ruhig ? 0 : Math.sin(r.uhr * 1.6 + l.p) * 2);
      c.fillStyle = D.lampion[l.f]; c.beginPath(); c.ellipse(x, y + 12, 10, 13, 0, 0, TAU); c.fill();
      c.strokeStyle = D.umriss; c.lineWidth = 2; c.stroke();
    }
    bildUnten(c, r.B.paar, r.br * 0.5, r.ho * D.paarY, D.paarB * r.br);
    c.fillStyle = D.schatten; c.fillRect(0, r.ho * D.tischY - 8, r.br, r.ho);
  }
  // Krug mit Wasser bzw. Wein darin: Farbe nur auf dem Krugkörper (eigene kleine Fläche, 'source-atop')
  function krugMalen(c) {
    const b = r.B.krug, f = fuss(), w = krugB(), h = krugH();
    if (!b) return;
    const k = Math.min(2, r.dpr), bw = Math.ceil(w * k), bh = Math.ceil(h * k);
    if (!fuell) fuell = document.createElement('canvas');
    if (fuell.width !== bw || fuell.height !== bh) { fuell.width = bw; fuell.height = bh; }
    const q = fuell.getContext('2d');
    q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, bw, bh); q.drawImage(b, 0, 0, bw, bh);
    q.globalCompositeOperation = 'source-atop';
    const band = krug.band, oben = (s) => spiegelImBild(s) * bh, li = D.krugInnen[0] * bw, iw = (D.krugInnen[1] - D.krugInnen[0]) * bw; // ohne Henkel
    if (krug.phase !== 'geht' || krug.stand <= 1) { // goldene Linie
      q.fillStyle = D.band; q.fillRect(li, oben(band.mitte + band.breite / 2), iw, oben(band.mitte - band.breite / 2) - oben(band.mitte + band.breite / 2));
      q.fillStyle = D.bandMitte; q.fillRect(li, oben(band.mitte) - k, iw, 2 * k);
    }
    if (krug.stand > 0) {
      const y = oben(krug.stand) + (r.ruhig ? 0 : Math.sin(r.uhr * 9) * k);
      q.fillStyle = D.wasser; q.fillRect(li, y, iw, bh - y);
      if (krug.wein > 0) { q.globalAlpha = krug.wein; q.fillStyle = D.wein; q.fillRect(li, y, iw, bh - y); q.globalAlpha = 1; }
    }
    c.drawImage(fuell, f.x - w / 2, f.y - h, w, h);
    // Marken links und rechts am Krug, damit man die Linie auch am Rand sieht
    const my = f.y - h + spiegelImBild(band.mitte) * h;
    c.fillStyle = D.bandRand; c.strokeStyle = D.umriss; c.lineWidth = 2;
    for (const s of [-1, 1]) { const x = f.x + s * (w / 2 + 4); c.beginPath(); c.moveTo(x, my); c.lineTo(x + s * 14, my - 9); c.lineTo(x + s * 14, my + 9); c.closePath(); c.fill(); c.stroke(); }
  }
  function diener(c) {
    const d = r.B.diener, dw = D.dienerB * r.br, dx = D.dienerX * r.br, dy = r.ho * D.dienerY, giesst = krug.phase === 'giessen';
    bildUnten(c, d, dx, dy, dw, false, giesst ? -0.08 : 0);
    if (!giesst || !d) return;
    const dh = dw * d.height / d.width, sx = dx - dw / 2 + D.ausguss[0] * dw, sy = dy - dh + D.ausguss[1] * dh;
    const f = fuss(), mx = f.x, my = f.y - krugH() + D.oeffnung * krugH();
    c.strokeStyle = D.strahl; c.lineCap = 'round'; c.lineWidth = 5 + Math.min(6, krug.gehalten * 3);
    c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(sx - (sx - mx) * 0.2, sy - 10, mx, my); c.stroke();
  }
  function malen(c) {
    hintergrund(c);
    krugMalen(c);
    diener(c);
    r.faktorBei(D.krugX * r.br - 30, r.ho * D.krugY + 14);
  }
  return {
    bilder: D.bilder(r.ev.bilder), neu, schritt, malen, finger, messen,
    rufY: () => r.kopfUnten + 12, // Sprechblasen oben (unten sind Krug und Markierung)
    abbau: () => { if (fuell) fuell.width = fuell.height = 0; }, // Hilfsfläche sofort frei (iPhone)
    test: () => ({ krug: () => ({ phase: krug.phase, stand: krug.stand, mitte: krug.band.mitte, breite: krug.band.breite, x: fuss().x / r.br, y: spiegelY(0.5) / r.ho }) }),
  };
}

export const kruegeOeffnen = (ebene, daten, aktionen) => minispielOeffnen(ebene, { ...daten, art: 'kruege' }, aktionen, bauen);
