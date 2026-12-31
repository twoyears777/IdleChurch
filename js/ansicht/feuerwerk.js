// ANSICHT: Silvester-Feuerwerk über der Map (ab 1.36.2, Wunsch Lukas). Raketen steigen auf und platzen als Funken-Kreis.
// Schicht über der Welt, unter Kopf/Leiste/Fenstern, Klicks gehen durch. Aussehen: design/feuerwerk.css.
// Wann: js/logik/feuerwerk.js (Zeitraum aus js/inhalte/feuerwerk.js), Schalter 'feuerwerk'. Aus bei „Bewegung reduzieren“ (CSS).
import { FEUERWERK } from '../inhalte/feuerwerk.js';
import { feuerwerkLaeuft, feuerwerkAbstand } from '../logik/feuerwerk.js';
import { ANIMATION } from '../../design/aussehen.js';

const A = ANIMATION.feuerwerk;

const zw = (a, b) => a + Math.random() * (b - a);

function rakete(schicht) {
  if (schicht.childElementCount >= FEUERWERK.hoechstGleichzeitig) return;
  const r = document.createElement('div');
  r.className = 'fw-rakete';
  r.dataset.farbe = String(1 + Math.floor(Math.random() * A.farben));
  r.style.setProperty('--x', zw(10, 90).toFixed(1) + '%');
  r.style.setProperty('--hoehe', zw(18, 48).toFixed(1) + 'vh'); // Platzhöhe von oben
  r.style.setProperty('--groesse', zw(80, 140).toFixed(0) + 'px'); // Radius der Funken
  const n = Math.round(zw(...A.funken));
  const knall = document.createElement('div');
  knall.className = 'fw-knall';
  for (let i = 0; i < n; i++) {
    const f = document.createElement('i');
    f.style.setProperty('--w', ((360 / n) * i + zw(-6, 6)).toFixed(1) + 'deg');
    f.style.setProperty('--weite', zw(0.75, 1).toFixed(2));
    knall.appendChild(f);
  }
  r.appendChild(knall);
  schicht.appendChild(r);
  setTimeout(() => r.remove(), A.zeigMs);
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
      if (!document.hidden && an() && feuerwerkLaeuft(jetzt)) rakete(schicht);
    } catch { /* Gag darf das Spiel nie stören */ }
    setTimeout(weiter, feuerwerkLaeuft(jetzt) ? feuerwerkAbstand(jetzt) : A.ruheMs);
  };
  setTimeout(weiter, A.startMs);
}
