// ANSICHT: Knopf zum Match-Spiel auf der Startseite (ab 1.26.0, Schalter 'match'). Eigene Datei, damit das Hauptspiel
// vom Match nur diesen Knopf lädt. Aussehen: design/elemente-17t-match.css.
import { TEXTE } from '../inhalte/texte.js';
import { ASSETS, bild } from '../../design/assets.js';

export function matchKnopfBauen(beiTippen) {
  const k = document.createElement('button');
  k.className = 'match-knopf';
  k.hidden = true;
  k.innerHTML = `<span class="match-knopf-bild">${bild(ASSETS.match('manna'), '')}</span>`;
  k.setAttribute('aria-label', TEXTE.match.titel);
  k.addEventListener('click', beiTippen);
  document.body.appendChild(k);
  return k;
}
export function matchKnopfZeigen(k, sichtbar) { if (k.hidden === sichtbar) k.hidden = !sichtbar; }
