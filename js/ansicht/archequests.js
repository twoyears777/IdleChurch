// ANSICHT: Arche-Quests auf der Event-Map (ab 1.25.0, Wunsch Lukas 25.12.2026): dunkle Laternen antippen, Kisten vom Elefanten,
// Stand „Tierpaare an Bord“ und die Arche-Truhe. Regeln: js/logik/archequests.js, Aussehen: design/event-arche.css. Das Wimmelbild: wimmelbild.js.
import { ANIMATION, SYMBOLE } from '../../design/aussehen.js';
import { ASSETS, bild } from '../../design/assets.js';
import { dunkleLaternen, questArt, paareAnBord } from '../logik/archequests.js';
import { esc, setzen, zahl } from './format.js';

let A = ASSETS.arche; // ab 1.31.0 je Event (archeStandBauen setzt den Bilder-Ordner, z. B. babel)
const nach = (ms, tun) => setTimeout(tun, ms);
function dran(klasse, html, x, y, ms) { // kurzer Effekt an einer Stelle des Bildschirms
  const e = document.createElement('div');
  e.className = klasse; e.innerHTML = html;
  e.style.left = x + 'px'; e.style.top = y + 'px';
  document.body.appendChild(e);
  nach(ms, () => e.remove());
  return e;
}
const mitte = (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

// ---------- Ölzweige spritzen heraus ----------
export function zweigeSpritzen(x, y, n = 8, weit = 80) {
  for (let i = 0; i < n; i++) {
    const e = dran('arche-zweig', SYMBOLE.spenden, x, y, ANIMATION.archeZweigMs);
    const w = Math.PI * (1.1 + 0.8 * ((i + 0.5) / n)), k = weit * (0.6 + Math.random() * 0.6);
    e.style.setProperty('--dx', (Math.cos(w) * k).toFixed(0) + 'px');
    e.style.setProperty('--dy', (Math.sin(w) * k).toFixed(0) + 'px');
    e.style.setProperty('--dreh', (Math.random() * 500 - 250).toFixed(0) + 'deg');
  }
}
export function textAuf(x, y, text, klasse = '') { // am Rand nach innen rücken, damit nichts abgeschnitten ist
  const e = dran('arche-text ' + klasse, esc(text), x, y, ANIMATION.archeTextMs), halb = e.offsetWidth / 2 + 10;
  e.style.left = Math.max(halb, Math.min(innerWidth - halb, x)) + 'px';
}

// ---------- Laternen ----------
const laternen = () => [...document.querySelectorAll('#welt-inhalt [data-laterne]')];
export function laternenEinrichten(inhalt, tippen) {
  inhalt.addEventListener('click', (e) => { const l = e.target.closest('[data-laterne].dunkel'); if (l) tippen(Number(l.dataset.laterne), l); });
}
export function laternenZeigen(stand, event) {
  const dunkel = dunkleLaternen(questArt(stand, 'laternen'), event);
  for (const l of laternen()) l.classList.toggle('dunkel', dunkel.includes(Number(l.dataset.laterne)));
}
export function zurLaterne(welt, stand, event) {
  const oben = welt.getBoundingClientRect(), nah = welt.scrollTop + welt.clientHeight / 2;
  const ziel = dunkleLaternen(questArt(stand, 'laternen'), event).map((n) => laternen().find((l) => Number(l.dataset.laterne) === n)).filter(Boolean)
    .map((l) => { const r = l.getBoundingClientRect(); return { y: welt.scrollTop + r.top - oben.top + r.height / 2 }; })
    .sort((a, b) => Math.abs(a.y - nah) - Math.abs(b.y - nah))[0];
  if (ziel) welt.scrollTo({ top: ziel.y - welt.clientHeight * 0.55, behavior: 'smooth' });
}
export function laterneLeuchtet(l, betrag, kette, texte, fertig) {
  const [x, y] = mitte(l);
  l.classList.add('zuendet'); nach(ANIMATION.archeTextMs, () => l.classList.remove('zuendet'));
  zweigeSpritzen(x, y - 10, 3 + kette * 2, 50 + kette * 12);
  textAuf(x, y - 34, '+' + zahl(betrag));
  if (fertig) textAuf(innerWidth / 2, innerHeight * 0.4, texte.laternenFertig, 'gross');
  else if (kette > 1) textAuf(x, y - 62, texte.kette(kette), 'kette k' + Math.min(5, kette));
}

// ---------- Elefant ----------
export function zumElefanten(welt, karren) {
  if (!karren || karren.hidden) return false;
  const r = karren.getBoundingClientRect(), o = welt.getBoundingClientRect();
  welt.scrollTo({ top: welt.scrollTop + r.top - o.top - welt.clientHeight * 0.55, behavior: 'smooth' });
  return true;
}
export function kisteFaellt(karren, leer) {
  const [x, y] = mitte(karren);
  karren.classList.remove('ruckelt'); void karren.offsetWidth; karren.classList.add('ruckelt');
  const k = dran('arche-kiste', bild(A('kiste'), ''), x, y - 26, ANIMATION.archeKisteMs);
  k.style.setProperty('--dx', (Math.random() < 0.5 ? -1 : 1) * (44 + Math.random() * 16) + 'px');
  const kx = x + parseFloat(k.style.getPropertyValue('--dx'));
  nach(ANIMATION.archeKisteMs - 60, () => zweigeSpritzen(kx, y + 18, leer ? 16 : 6, leer ? 120 : 60));
}

// ---------- Stand „Tierpaare an Bord“ und Arche-Truhe ----------
export function archeStandBauen(event, texte, tippen) {
  A = (name) => ASSETS.eventUi(event.bilder, name);
  if (!event.archeTruhe) return null;
  const k = document.createElement('button');
  k.className = 'arche-stand';
  k.innerHTML = `<span class="arche-stand-bild">${bild(A(event.bilder === 'arche' ? 'arche' : 'stand'), '')}</span><span class="arche-stand-zahl"></span>`;
  k.setAttribute('aria-label', texte.arche.knopf);
  k.addEventListener('click', tippen);
  document.body.appendChild(k);
  return k;
}
export function archeStandZeigen(k, stand, event, texte) {
  if (!k) return;
  const n = paareAnBord(stand), von = event.archeTruhe.paare, voll = n >= von;
  k.classList.toggle('voll', voll);
  const anteil = Math.min(1, n / von).toFixed(3);
  if (k.style.getPropertyValue('--anteil') !== anteil) k.style.setProperty('--anteil', anteil);
  setzen(k.lastElementChild, voll ? texte.arche.auf : texte.arche.stand(n, von));
}
// Quest abgeholt: ein Tierpaar hüpft vom Quest-Kasten zur Arche
export function paarHuepft(quest, k) {
  if (!quest || !k) return;
  const [x, y] = mitte(quest), [zx, zy] = mitte(k);
  const e = dran('arche-paar', bild(A('quest-paare'), ''), x, y, ANIMATION.archePaarMs);
  e.style.setProperty('--dx', (zx - x) + 'px'); e.style.setProperty('--dy', (zy - y) + 'px');
  nach(ANIMATION.archePaarMs - 80, () => { k.classList.remove('puls'); void k.offsetWidth; k.classList.add('puls'); });
}
export function kurzHinweis(k, text) {
  document.querySelector('.arche-hinweis')?.remove();
  const r = k.getBoundingClientRect();
  dran('arche-hinweis', esc(text), Math.max(12, Math.min(innerWidth - 222, r.left)), r.bottom + 8, ANIMATION.archeHinweisMs);
}
// Truhe fällt herein, wackelt, geht beim Antippen auf. Die Ölzweige sind da schon gutgeschrieben.
export function archeTruheZeigen(ebene, texte, betrag, klang) {
  const e = document.createElement('div');
  e.className = 'arche-show';
  e.innerHTML = `<div class="arche-show-strahlen"></div><h2>${esc(texte.arche.titel)}</h2>
    <button class="arche-show-truhe" aria-label="${esc(texte.arche.tippen)}">${bild(A('truhe'), '')}${bild(A('truheauf'), '')}</button>
    <p class="arche-show-tipp">${esc(texte.arche.tippen)}</p>
    <p class="arche-show-betrag">${SYMBOLE.spenden}<b>+${esc(zahl(betrag))}</b></p><button class="segen-knopf">${esc(texte.arche.weiter)}</button>`;
  const truhe = e.querySelector('.arche-show-truhe');
  e.addEventListener('click', (ev) => {
    if (e.classList.contains('auf')) { if (ev.target.closest('.segen-knopf')) e.remove(); return; }
    e.classList.add('auf');
    klang('truhe'); nach(260, () => klang('levelHoch'));
    const [x, y] = mitte(truhe);
    for (let i = 0; i < 3; i++) nach(i * 160, () => zweigeSpritzen(x, y - 20, 14, 150 + i * 50));
  });
  ebene.appendChild(e);
}
