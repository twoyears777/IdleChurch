// ANSICHT: Meldung "Willkommen zurück" nach dem Weglegen der App.
import { TEXTE } from '../inhalte/texte.js';
import { SYMBOLE } from '../../design/aussehen.js';
import { zahl, dauer, esc } from './format.js';

// beiZu: wird aufgerufen, wenn die Meldung geschlossen wird.
export function offlineMelden(ebene, verdient, sek, beiZu) {
  if (verdient <= 0) return;
  ebene.querySelectorAll('.offline').forEach((e) => e.remove());
  const T = TEXTE.offline;
  const hg = document.createElement('div');
  hg.className = 'hintergrund offline';
  const box = document.createElement('div');
  box.className = 'meldung offline';
  box.innerHTML = `
    <h2>${esc(T.titel)}</h2>
    <p>${esc(T.text(dauer(sek)))}</p>
    <div class="gross">${SYMBOLE.spenden} +${zahl(verdient)}</div>
    <button>${esc(T.knopf)}</button>`;
  const zu = () => { hg.remove(); box.remove(); if (beiZu) beiZu(); };
  box.querySelector('button').addEventListener('click', zu);
  hg.addEventListener('click', zu);
  ebene.append(hg, box);
}
