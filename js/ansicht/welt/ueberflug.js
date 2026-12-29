// ANSICHT: Rückenwind des Missionsfliegers (ab 1.32.0) – der Flieger fliegt einmal quer über den Bildschirm, danach steht die Restzeit
// an seinem Flugplatz. Wann er fliegt und was es bringt: js/logik/rueckenwind.js. Keine eigenen Texte, Farben oder Spielwerte.
// Sparsam für schwache Handys: ein Bild, nur transform/opacity (design/elemente-17v-rueckenwind.css), danach wieder weg.
import { ANIMATION, SYMBOLE } from '../../../design/aussehen.js';
import { rueckenwindStatus, RUECKENWIND_VON } from '../../logik/rueckenwind.js';
import { REGELN } from '../../inhalte/regeln.js';
import { el, schalten } from '../dom.js';
import { setzen, faktor } from '../format.js';
import { T } from './hilfen.js';

export function ueberflugZeigen() {
  document.querySelector('.ueberflug')?.remove();
  const e = el('div', 'ueberflug', `<span class="uf-schatten"></span><span class="uf-flieger"><i></i><i></i><i></i>${SYMBOLE.flieger}</span>`);
  e.setAttribute('aria-hidden', 'true');
  document.body.appendChild(e);
  setTimeout(() => e.remove(), ANIMATION.ueberflugMs);
}

// pro Bild: Schild „×3 0:42“ am Flugplatz, solange der Rückenwind weht
export function windZeigen(ansichten, zustand, jetzt) {
  const a = ansichten.get(RUECKENWIND_VON);
  if (!a) return;
  const st = rueckenwindStatus(zustand, jetzt);
  const an = st.phase === 'aktiv';
  if (an && !a.windUhr) a.box.querySelector('.gebaeude-platz').appendChild(a.windUhr = el('span', 'wind-uhr'));
  if (!a.windUhr) return;
  schalten(a.windUhr, 'hidden', !an);
  if (an) setzen(a.windUhr, T.windUhr(faktor(REGELN.rueckenwind.faktor), st.rest));
}
