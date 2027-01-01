// ANSICHT: das bewegte Band der Rainbow-Karte „ICH BIN“ (ab 1.41.0): drei Ströme fließen in ein Licht, darin dreht sich eine
// einzige Linie mit drei Schlingen. Farben und Maße: design/ichbin.js. Hört von selbst auf, sobald die Karte weg ist.
import { ICHBIN_BAND as B, farbText } from '../../../design/ichbin.js';

const ZWEIPI = Math.PI * 2;
// Farbe an der Stelle p (0–1) der einen Linie: Gold → Blau → Feuer → wieder Gold
const mischen = (p) => {
  const f = ((p % 1) + 1) % 1 * 3, i = Math.floor(f), t = f - i, w = t * t * (3 - 2 * t);
  const a = B.farben[i % 3], b = B.farben[(i + 1) % 3];
  return a.map((v, k) => v + (b[k] - v) * w);
};
const PALETTE = Array.from({ length: 60 }, (_, i) => farbText(mischen(i / 60)));
const farbeBei = (p) => PALETTE[Math.floor((((p % 1) + 1) % 1) * 60) % 60];

function stroeme(x, zeit, b, h, anteil) {
  const S = B.strom, mx = B.mitte.x * b, my = B.mitte.y * h;
  for (let k = 0; k < 3; k++) {
    x.strokeStyle = farbText(B.farben[k]);
    for (let f = 0; f < S.faeden; f++) {
      const seite = (f / (S.faeden - 1) - 0.5) * 2, eigen = Math.sin(f * 12.9 + k * 4.1);
      let vx = 0, vy = 0;
      for (let i = 0; i <= S.punkte; i++) {
        const t = i / S.punkte, nah = 1 - t;
        const r = (S.innen + (S.aussen - S.innen) * Math.pow(nah, 1.25)) * b;
        const welle = Math.sin(zeit * 0.9 + f * 1.7 + t * 6 + k) * 0.05 * nah;
        const w = (B.winkel[k] * Math.PI) / 180 + S.drall * t * t + seite * S.breite * (0.25 + 0.75 * nah) * 0.6 + welle;
        const px = mx + Math.cos(w) * r, py = my + Math.sin(w) * r;
        if (i) {
          const puls = Math.pow(0.5 + 0.5 * Math.sin(ZWEIPI * (t * 1.3 - zeit / S.flussSek + eigen)), 3);
          x.globalAlpha = anteil * (0.07 + 0.65 * puls) * Math.min(1, t * 2.2, nah * 5) * (1 - 0.45 * Math.abs(seite));
          x.lineWidth = S.strich * (0.7 + 1.3 * puls);
          x.beginPath(); x.moveTo(vx, vy); x.lineTo(px, py); x.stroke();
        }
        vx = px; vy = py;
      }
    }
  }
}

function knoten(x, zeit, b, h, kx, ky, anteil) {
  const K = B.knoten, mx = B.mitte.x * b, my = B.mitte.y * h, r = K.radius * b;
  const dy = Math.sin((zeit / K.drehSek) * ZWEIPI) * 0.75 + kx * 0.6, dx = Math.cos((zeit / K.drehSek) * ZWEIPI) * 0.35 - ky * 0.5, dz = (zeit / K.drehSek) * ZWEIPI / 3;
  const sy = Math.sin(dy), cy = Math.cos(dy), sx = Math.sin(dx), cx = Math.cos(dx), sz = Math.sin(dz), cz = Math.cos(dz);
  const punkt = (t, f) => {
    const a = (f / K.faeden) * ZWEIPI + t * 4 + zeit * 0.4, d = f < 0 ? 0 : K.dicke;
    const q = 1 + (d * Math.cos(a)) / 3;
    const px = (Math.sin(t) + 2 * Math.sin(2 * t)) * q, py = (Math.cos(t) - 2 * Math.cos(2 * t)) * q, pz = -Math.sin(3 * t) + d * Math.sin(a);
    const x1 = px * cz - py * sz, y1 = px * sz + py * cz, x2 = x1 * cy + pz * sy, z2 = pz * cy - x1 * sy;
    return [mx + x2 * r, my + (y1 * cx - z2 * sx) * r, y1 * sx + z2 * cx];
  };
  const linie = (f, strich, hell, schritt) => {
    let v = punkt(0, f);
    for (let i = schritt; i <= K.punkte; i += schritt) {
      const t = (i / K.punkte) * ZWEIPI, p = punkt(t, f), tief = Math.max(0, Math.min(1, 0.5 + p[2] / 5));
      const puls = Math.pow(0.5 + 0.5 * Math.cos(t - zeit * 1.4), 6);
      x.strokeStyle = farbeBei(i / K.punkte - zeit / K.farbeSek);
      x.globalAlpha = Math.min(1, anteil * hell * (K.tiefe + (1 - K.tiefe) * tief + 0.5 * puls));
      x.lineWidth = strich * (0.7 + 0.6 * tief + 0.5 * puls);
      x.beginPath(); x.moveTo(v[0], v[1]); x.lineTo(p[0], p[1]); x.stroke();
      v = p;
    }
  };
  linie(-1, K.schein * 2.4, 0.12, 3);
  linie(-1, K.schein, 0.3, 2);
  for (let f = 0; f < K.faeden; f++) linie(f, K.strich, 0.95, 1);
}

function licht(x, zeit, b, h, anteil) {
  const mx = B.mitte.x * b, my = B.mitte.y * h, r = B.licht.radius * b * (1 + 0.05 * Math.sin(zeit * 1.1));
  const g = x.createRadialGradient(mx, my, 0, mx, my, r);
  for (const [wo, farbe] of B.licht.verlauf) g.addColorStop(wo, farbe);
  x.globalAlpha = anteil * 0.85; x.fillStyle = g;
  x.fillRect(mx - r, my - r, r * 2, r * 2);
}

function bild(x, zeit, kx, ky, anteil) {
  const { breite: b, hoehe: h } = B;
  x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, b, h);
  x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
  stroeme(x, zeit, b, h, anteil); licht(x, zeit, b, h, anteil); knoten(x, zeit, b, h, kx, ky, anteil);
}

// Band auf einer Karte (.ib-karte mit canvas.ib-band) laufen lassen. Mehrfach aufrufen schadet nicht
export function bandStarten(karte) {
  const c = karte?.querySelector?.('canvas.ib-band');
  const x = c?.getContext?.('2d');
  if (!x || c.laeuft) return;
  if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { bild(x, 3, 0, 0, 1); return; }
  c.laeuft = true;
  let start = 0, zuletzt = 0, kx = 0, ky = 0;
  const weiter = (t) => {
    if (!c.isConnected) { c.width = 0; c.height = 0; return; } // Karte weg: Speicher sofort frei (iPhone)
    requestAnimationFrame(weiter);
    if (t - zuletzt < 1000 / B.bilderProSek - 4) return;
    zuletzt = t; start = start || t;
    const s = karte.style;
    kx += ((Number(s.getPropertyValue('--kx')) || 0) - kx) * 0.15;
    ky += ((Number(s.getPropertyValue('--ky')) || 0) - ky) * 0.15;
    bild(x, (t - start) / 1000 + 3, kx, ky, Math.min(1, (t - start) / 900));
  };
  requestAnimationFrame(weiter);
}
