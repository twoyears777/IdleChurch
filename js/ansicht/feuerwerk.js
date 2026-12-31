// ANSICHT: Silvester-Feuerwerk über der Map (ab 1.36.2, Wunsch Lukas). Raketen steigen auf und platzen; ab 1.36.3 (Wunsch Lukas:
// „mehr Muster und verschiedenes Feuerwerk“) in Sorten: Kugel, Doppelring, Saturn-Ring, Herz, Stern, Kreuz, Spirale, Goldregen,
// Glitzer – dazu ab und zu eine Salve. Schicht über der Welt, unter Kopf/Leiste/Fenstern, Klicks gehen durch.
// Aussehen: design/feuerwerk.css (data-art). Wann: js/logik/feuerwerk.js, Schalter 'feuerwerk'. Aus bei „Bewegung reduzieren“ (CSS).
import { FEUERWERK } from '../inhalte/feuerwerk.js';
import { feuerwerkLaeuft, feuerwerkAbstand } from '../logik/feuerwerk.js';
import { ANIMATION } from '../../design/aussehen.js';

const A = ANIMATION.feuerwerk;
const zw = (a, b) => a + Math.random() * (b - a);
const ganz = (a, b) => Math.round(zw(a, b));
const kreis = (i, n) => (Math.PI * 2 * i) / n;

// Muster: Punkte auf dem Einheitskreis (Radius ~1), y nach unten. b = zweite Farbe.
const MUSTER = {
  kugel: (n) => Array.from({ length: n }, (_, i) => { const w = kreis(i, n) + zw(-0.1, 0.1), r = zw(0.75, 1); return { x: Math.cos(w) * r, y: Math.sin(w) * r }; }),
  weide: (n) => MUSTER.kugel(n),
  glitzer: (n) => Array.from({ length: n }, () => { const w = zw(0, Math.PI * 2), r = Math.sqrt(Math.random()); return { x: Math.cos(w) * r, y: Math.sin(w) * r }; }),
  doppel: (n) => Array.from({ length: n }, (_, i) => { const b = i % 2 === 1, w = kreis(i, n); const r = b ? 0.5 : 1; return { x: Math.cos(w) * r, y: Math.sin(w) * r, b }; }),
  ring: (n) => Array.from({ length: n }, (_, i) => { const w = kreis(i, n), k = A.ringKippen; return { x: Math.cos(w), y: Math.sin(w) * k }; }),
  herz: (n) => Array.from({ length: n }, (_, i) => { const t = kreis(i, n);
    return { x: (16 * Math.sin(t) ** 3) / 17, y: -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17 }; }),
  stern: (n) => Array.from({ length: n }, (_, i) => { // 10 Ecken (außen/innen) abwechselnd, Punkte auf den Kanten
    const p = (i / n) * 10, e = Math.floor(p), f = p - e;
    const ecke = (k) => { const w = -Math.PI / 2 + (Math.PI * k) / 5, r = k % 2 ? A.sternInnen : 1; return [Math.cos(w) * r, Math.sin(w) * r]; };
    const [x1, y1] = ecke(e), [x2, y2] = ecke(e + 1); return { x: x1 + (x2 - x1) * f, y: y1 + (y2 - y1) * f }; }),
  kreuz: (n) => Array.from({ length: n }, (_, i) => { const lang = Math.round(n * 0.62);
    if (i < lang) return { x: 0, y: -1 + (1.9 * i) / (lang - 1) };
    const q = i - lang, m = n - lang; return { x: -0.62 + (1.24 * q) / Math.max(1, m - 1), y: -0.4 }; }),
  spirale: (n) => Array.from({ length: n }, (_, i) => { const t = i / n, w = t * Math.PI * 4; return { x: Math.cos(w) * t, y: Math.sin(w) * t, b: i % 2 === 1 }; }),
};

function sorteZiehen() {
  const liste = Object.entries(A.arten);
  let z = Math.random() * liste.reduce((s, [, g]) => s + g, 0);
  for (const [art, g] of liste) { z -= g; if (z <= 0) return art; }
  return liste[0][0];
}

function farbe() { return 1 + Math.floor(Math.random() * A.farben); }

function rakete(schicht, art = sorteZiehen(), x = zw(10, 90)) {
  if (schicht.childElementCount >= FEUERWERK.hoechstGleichzeitig) return;
  const r = document.createElement('div');
  r.className = 'fw-rakete';
  r.dataset.art = art;
  const f1 = A.festeFarbe[art] ?? farbe();
  let f2 = farbe();
  if (f2 === f1) f2 = (f1 % A.farben) + 1;
  r.dataset.farbe = String(f1);
  r.dataset.farbe2 = String(f2);
  r.style.setProperty('--x', x.toFixed(1) + '%');
  r.style.setProperty('--hoehe', zw(...A.hoeheVh).toFixed(1) + 'vh');
  const groesse = zw(...(A.groesse[art] || A.groesse.kugel));
  const knall = document.createElement('div');
  knall.className = 'fw-knall';
  for (const p of MUSTER[art](ganz(...(A.funken[art] || A.funken.kugel)))) {
    const i = document.createElement('i');
    if (p.b) i.className = 'b';
    i.style.setProperty('--dx', (p.x * groesse).toFixed(1) + 'px');
    i.style.setProperty('--dy', (p.y * groesse).toFixed(1) + 'px');
    i.style.setProperty('--w', ((Math.atan2(p.y, p.x) * 180) / Math.PI).toFixed(1) + 'deg');
    knall.appendChild(i);
  }
  r.appendChild(knall);
  schicht.appendChild(r);
  setTimeout(() => r.remove(), A.zeigMs);
}

function salve(schicht) {
  const art = Math.random() < 0.5 ? 'kugel' : 'glitzer';
  const mitte = zw(25, 75);
  [-A.salveBreite, 0, A.salveBreite].forEach((d, k) => setTimeout(() => rakete(schicht, art, mitte + d), k * A.salveAbstandMs));
}

export function feuerwerkEinrichten({ an }) {
  if (document.getElementById('feuerwerk')) return;
  const schicht = document.createElement('div');
  schicht.id = 'feuerwerk';
  schicht.className = 'feuerwerk';
  schicht.setAttribute('aria-hidden', 'true');
  document.body.appendChild(schicht);
  const weiter = () => {
    const jetzt = Date.now();
    try {
      if (!document.hidden && an() && feuerwerkLaeuft(jetzt)) {
        if (Math.random() < A.salveChance) salve(schicht); else rakete(schicht);
      }
    } catch { /* Gag darf das Spiel nie stören */ }
    setTimeout(weiter, feuerwerkLaeuft(jetzt) ? feuerwerkAbstand(jetzt) : A.ruheMs);
  };
  setTimeout(weiter, A.startMs);
}
