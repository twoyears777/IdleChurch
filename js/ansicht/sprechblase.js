// ANSICHT: Sprechblasen der Charaktere (ab 0.73.0, Wunsch Lukas 09.12.2026). Keine eigenen Texte, Farben oder Werte.
// Die Blase liegt in einer eigenen festen Ebene über der Spielwelt (unter Kopf, Leiste und Fenstern) und folgt der
// Figur, solange sie steht (die Welt kann scrollen). Figuren tragen data-charakter (welt/aufbau.js, welt/bereich.js).
// Aussehen: design/elemente-21-sprechblase.css. Werte: js/inhalte/gespraech.js → GESPRAECH.
import { GESPRAECH } from '../inhalte/gespraech.js';

let ebene = null;

function ebeneHolen() {
  if (ebene?.isConnected) return ebene;
  ebene = document.createElement('div');
  ebene.className = 'gespraech-ebene';
  ebene.setAttribute('aria-live', 'polite');
  document.body.appendChild(ebene);
  return ebene;
}

// Figur eines Charakters, wenn sie gerade zu sehen ist (nicht versteckt, im Bildschirm unter dem Kopf)
function figurVon(id) {
  for (const f of document.querySelectorAll(`.figur[data-charakter="${id}"]`)) {
    if (f.hidden || f.closest('[hidden]') || !f.offsetParent) continue;
    const r = f.getBoundingClientRect();
    const hoehe = globalThis.innerHeight || 0;
    if (r.width > 0 && r.bottom > hoehe * 0.15 && r.top < hoehe * 0.85) return f;
  }
  return null;
}

// ids aller Charaktere, deren Figur gerade zu sehen ist
export function sichtbareSprecher() {
  const ids = new Set();
  for (const f of document.querySelectorAll('.figur[data-charakter]')) {
    const id = f.dataset.charakter;
    if (!ids.has(id) && figurVon(id)) ids.add(id);
  }
  return [...ids];
}

// Blase über der Figur zeigen; gibt false zurück, wenn die Figur nicht zu sehen ist
export function sprechblaseZeigen(id, text) {
  const figur = figurVon(id);
  if (!figur) return false;
  const e = ebeneHolen();
  e.querySelector(`.gespraech-blase[data-von="${id}"]`)?.remove();
  const b = document.createElement('div');
  b.className = 'gespraech-blase';
  b.dataset.von = id;
  b.textContent = text;
  b.style.maxWidth = GESPRAECH.breite + 'px';
  b.style.setProperty('--blase-ms', GESPRAECH.sichtbarMs + 'ms');
  e.appendChild(b);
  const ende = performance.now() + GESPRAECH.sichtbarMs;
  const folgen = () => {
    if (!b.isConnected) return;
    if (performance.now() > ende || !figur.isConnected) { b.remove(); return; }
    const r = figur.getBoundingClientRect();
    const breite = document.documentElement.clientWidth || globalThis.innerWidth || 0;
    const halb = b.offsetWidth / 2;
    const mitte = r.left + r.width / 2;
    const x = Math.min(Math.max(mitte, GESPRAECH.rand + halb), breite - GESPRAECH.rand - halb);
    b.style.left = Math.round(x) + 'px';
    b.style.top = Math.round(r.top) + 'px';
    requestAnimationFrame(folgen);
  };
  folgen();
  return true;
}

// alle Blasen weg (z. B. beim Öffnen eines Fensters oder Neubau der Welt)
export function sprechblasenWeg() {
  ebene?.replaceChildren();
}
