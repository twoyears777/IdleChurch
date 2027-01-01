// ANSICHT: Hinweis „Bitte drehen“ (ab 1.39.2, Wunsch Lukas 01.01.2027: Querformat im normalen Spiel sperren, weniger Arbeit).
// Die Homebildschirm-App ist per Manifest auf Hochformat gestellt; im Browser lässt sich das Drehen nicht verbieten,
// darum deckt dieser Hinweis ein quer gehaltenes Handy ganz zu. Wann er zu sehen ist, steht nur im CSS (elemente-17y-fenster.css).
// DESERT (js/match.js) ruft das nicht auf, dort wird quer gespielt.
import { el } from './dom.js';
import { TEXTE } from '../inhalte/texte.js';

export function hochformatHinweis() {
  const h = el('div', 'bitte-drehen');
  h.innerHTML = '<i class="bitte-drehen-handy"></i>';
  h.append(el('p', '', TEXTE.bitteDrehen));
  document.body.append(h);
}
