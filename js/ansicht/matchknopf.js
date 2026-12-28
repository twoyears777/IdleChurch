// ANSICHT: Knopf zum Match-Spiel auf der Startseite (ab 1.26.0, Schalter 'match'). Eigene Datei, damit das Hauptspiel
// vom Match nur diesen Knopf lädt. Aussehen: design/elemente-17t-match.css.
import { TEXTE } from '../inhalte/texte.js';
import { ASSETS, bild } from '../../design/assets.js';

export function matchKnopfBauen(beiTippen) {
  const k = document.createElement('button');
  k.className = 'match-knopf';
  k.hidden = true;
  k.innerHTML = bild(ASSETS.match('knopf'), '');
  k.setAttribute('aria-label', TEXTE.match.titel);
  k.addEventListener('click', beiTippen);
  document.body.appendChild(k);
  return k;
}
// winken = hüpft ein paar Mal, damit man sieht, wo der Modus zu finden ist (nach „Später“ in der Ankündigung)
export function matchKnopfZeigen(k, sichtbar, winken = false) { if (k.hidden === sichtbar) k.hidden = !sichtbar; if (winken) { k.classList.add('winkt'); k.addEventListener('animationend', () => k.classList.remove('winkt'), { once: true }); } }
