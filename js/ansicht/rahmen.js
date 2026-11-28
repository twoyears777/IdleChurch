// ANSICHT: Kopfzeile (Spenden, Segen) und untere Leiste.
import { TEXTE } from '../inhalte/texte.js';
import { SYMBOLE } from '../../design/aussehen.js';
import { zahl, setzen, esc } from './format.js';

export function rahmenBauen(kopf, leiste) {
  const W = TEXTE.waehrung;
  kopf.innerHTML = `
    <div class="waehrung spenden">
      <span class="w-symbol">${SYMBOLE.spenden}</span>
      <div class="w-text"><span class="w-wert" data-wert="spenden">0</span>
        <span class="w-name">${esc(W.spenden)}<span class="w-pro-sek"></span></span></div>
    </div>
    <div class="waehrung segen">
      <span class="w-symbol">${SYMBOLE.segen}</span>
      <div class="w-text"><span class="w-wert" data-wert="segen">0</span>
        <span class="w-name">${esc(W.segen)}</span></div>
    </div>`;
  const L = TEXTE.leiste;
  leiste.innerHTML = ['shop', 'erfolge', 'einstellungen']
    .map((k) => `<button class="leiste-knopf" disabled><span>${SYMBOLE[k]}</span><small>${esc(L[k])}</small></button>`)
    .join('');
  return {
    spenden: kopf.querySelector('[data-wert="spenden"]'),
    segen: kopf.querySelector('[data-wert="segen"]'),
    proSek: kopf.querySelector('.w-pro-sek'),
  };
}

export function rahmenAktualisieren(r, spenden, segen, proSek) {
  setzen(r.spenden, zahl(spenden));
  setzen(r.segen, zahl(segen));
  setzen(r.proSek, proSek > 0 ? ' ' + TEXTE.proSekunde(zahl(proSek)) : '');
}
