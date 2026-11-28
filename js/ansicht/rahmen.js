// ANSICHT: Kopfzeile (Spenden, Segen, Prestige-Zähler) und untere Leiste.
import { TEXTE } from '../inhalte/texte.js';
import { SYMBOLE } from '../../design/aussehen.js';
import { kannPrestige, etwasVerbesserbar } from '../logik/spiel.js';
import { etwasEinsammelbar } from '../logik/erfolge.js';
import { etwasImShop } from '../logik/truhen.js';
import { MINISTRIES } from '../inhalte/ministries/index.js';
import { ALLE_CHARAKTERE } from '../inhalte/mitarbeiter/index.js';
import { zahl, setzen, esc } from './format.js';

export function rahmenBauen(kopf, leiste, aktionen) {
  const W = TEXTE.waehrung;
  kopf.innerHTML = `
    <button class="waehrung spenden" data-kopf="spenden" aria-label="${esc(TEXTE.spendenUebersicht.titel)}">
      <span class="w-symbol">${SYMBOLE.spenden}</span>
      <div class="w-text"><span class="w-wert" data-wert="spenden">0</span>
        <span class="w-name">${esc(W.spenden)}<span class="w-pro-sek"></span></span></div>
    </button>
    <div class="waehrung segen">
      <span class="w-symbol">${SYMBOLE.segen}</span>
      <div class="w-text"><span class="w-wert" data-wert="segen">0</span>
        <span class="w-name">${esc(W.segen)}</span></div>
    </div>
    <button class="waehrung prestige" data-kopf="prestige" aria-label="${esc(TEXTE.prestige.titel)}">
      <span class="w-symbol">${SYMBOLE.prestige}</span>
      <div class="w-text"><span class="w-wert" data-wert="prestige">0</span>
        <span class="w-name">${esc(W.prestige)}</span></div>
    </button>`;
  kopf.querySelector('[data-kopf="spenden"]').addEventListener('click', aktionen.spendenOeffnen);
  kopf.querySelector('[data-kopf="prestige"]').addEventListener('click', aktionen.prestigeOeffnen);
  const L = TEXTE.leiste;
  const aktiv = { karten: aktionen.sammlungOeffnen, shop: aktionen.shopOeffnen, erfolge: aktionen.erfolgeOeffnen }; // Einstellungen kommt später
  leiste.innerHTML = ['karten', 'shop', 'erfolge', 'einstellungen']
    .map((k) => `<button class="leiste-knopf ${aktiv[k] ? 'haupt' : ''}" data-leiste="${k}" ${aktiv[k] ? '' : 'disabled'}>
      <span>${SYMBOLE[k]}</span><small>${esc(L[k])}</small></button>`)
    .join('');
  leiste.addEventListener('click', (e) => {
    const k = e.target.closest('[data-leiste]');
    if (k && aktiv[k.dataset.leiste]) aktiv[k.dataset.leiste]();
  });
  return {
    spenden: kopf.querySelector('[data-wert="spenden"]'),
    segen: kopf.querySelector('[data-wert="segen"]'),
    proSek: kopf.querySelector('.w-pro-sek'),
    prestige: kopf.querySelector('[data-wert="prestige"]'),
    prestigeKnopf: kopf.querySelector('[data-kopf="prestige"]'),
    kartenKnopf: leiste.querySelector('[data-leiste="karten"]'),
    erfolgeKnopf: leiste.querySelector('[data-leiste="erfolge"]'),
    shopKnopf: leiste.querySelector('[data-leiste="shop"]'),
  };
}

export function rahmenAktualisieren(r, zustand, proSek) {
  setzen(r.spenden, zahl(zustand.lauf.spenden));
  setzen(r.segen, zahl(zustand.dauerhaft.segen));
  setzen(r.prestige, zahl(zustand.dauerhaft.prestige));
  r.prestigeKnopf.classList.toggle('bereit', kannPrestige(zustand)); // leuchtet, wenn Prestige geht
  // Punkt am Karten-Symbol, wenn mindestens eine Karte genug Karten fürs nächste Level hat
  r.kartenKnopf.classList.toggle('hinweis', etwasVerbesserbar(zustand, MINISTRIES, ALLE_CHARAKTERE));
  // Punkt am Erfolge-Symbol, wenn eine Erfolgs-Stufe aufs Einsammeln wartet
  r.erfolgeKnopf.classList.toggle('hinweis', etwasEinsammelbar(zustand));
  // Punkt am Shop-Symbol, wenn eine Truhe mit dem Segen bezahlbar ist
  r.shopKnopf.classList.toggle('hinweis', etwasImShop(zustand));
  setzen(r.proSek, proSek > 0 ? ' ' + TEXTE.proSekunde(zahl(proSek)) : '');
}
