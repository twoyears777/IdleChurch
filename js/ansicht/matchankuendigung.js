// ANSICHT: Ankündigung „Neuer Modus: DESERT“ im Vollbild (ab 1.28.0, Wunsch Lukas 28.12.2026: „dem neuen Modus würdig, genretypisch, Wow-Effekt“).
// Ablauf: Sandsturm (antippen, dann darf das iPhone auch Ton) → Band „Neuer Modus“ → die vier Figuren schlagen ein → das Logo schlägt ein → Knopf in den Modus.
// Antippen während der Show springt ans Ende. Texte: TEXTE.match.ankuendigung, Zeiten: MATCH_ANKUENDIGUNG (design/match.js), Aussehen: design/elemente-17u-ankuendigung.css.
// Bewegt werden nur Ort, Größe und Deckkraft (keine Filter, keine Masken): Das iPhone hat schon wegen weniger Speicher die App beendet.
import { TEXTE } from '../inhalte/texte.js';
import { ASSETS } from '../../design/assets.js';
import { MATCH_ANKUENDIGUNG as Z } from '../../design/match.js';
import { spielen } from '../system/klang.js';
import { esc } from './format.js';

const A = ASSETS.match, FIGUREN = [['mose', 'matchWelle'], ['paulus', 'matchHering'], ['jakob', 'matchGriff'], ['isaak', 'matchKrug']];
const bildDa = (name) => new Promise((ok) => { const b = new Image(); b.onload = b.onerror = ok; b.src = A(name); });
const wolken = (n, art) => Array.from({ length: n }, (_, i) => `<img class="${art} w${i}" src="${A(`sturm${i % 2}`)}" alt="">`).join('');
let offen = false;

// los = in den Modus wechseln, zu = „Später“. Merken tut es der Aufrufer (js/main.js)
export async function ankuendigungZeigen(ebene, { los, zu }) {
  if (offen) return;
  offen = true;
  await Promise.race([Promise.all(['logo', 'wueste', 'strahlen', 'sturm0', 'sturm1', ...FIGUREN.map(([f]) => `${f}-gross`)].map(bildDa)), new Promise((ok) => { setTimeout(ok, Z.bilderWartenMs); })]);
  const T = TEXTE.match.ankuendigung, e = document.createElement('div'); let uhren = [], stufe = 'sturm', tastatur = false;
  e.className = 'ma sturm'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true'); e.setAttribute('aria-label', `${T.band}: ${TEXTE.match.titel}`);
  const helden = FIGUREN.map(([f], i) => `<img class="ma-held h${i}" src="${A(`${f}-gross`)}" alt="" style="--ab:${Z.logoMs + 120 + i * 90}ms">`).join('');
  e.innerHTML = `<div class="ma-buehne">
      <img class="ma-grund" src="${A('strahlen')}" alt=""><div class="ma-szene"><img class="ma-strahlen" src="${A('strahlen')}" alt=""><div class="ma-helden">${helden}</div></div>
      ${FIGUREN.map(([f], i) => `<div class="ma-streifen ${f}" style="--ab:${Z.figurAbMs + i * Z.figurAlleMs}ms;--weg:${Z.logoMs - 160}ms"><span><img src="${A(`${f}-gross`)}" alt=""><b>${esc(TEXTE.match.figuren[f].name)}</b></span></div>`).join('')}
      <div class="ma-staub">${wolken(8, 'ma-puff')}</div>
      <img class="ma-logo" src="${A('logo')}" alt="${esc(TEXTE.match.titel)}">
      <div class="ma-band"><span>${esc(T.band)}</span></div>
    </div>
    <div class="ma-wolken">${wolken(12, 'ma-wolke')}</div>
    <div class="ma-vor"><p>${esc(T.vorher)}</p><b>${esc(T.tippen)}</b></div>
    <div class="ma-fuss"><p>${esc(T.satz)}</p><div class="ma-merkmale">${T.merkmale.map((m) => `<span>${esc(m)}</span>`).join('')}</div>
      <button class="ma-los">${esc(T.knopf)}</button><button class="ma-spaeter">${esc(T.spaeter)}</button></div>
    <i class="ma-blitz"></i>`;
  for (const [k, ms] of Object.entries({ band: Z.bandMs, logo: Z.logoMs, fuss: Z.fussMs })) e.style.setProperty(`--${k}`, `${ms}ms`);
  ebene.append(e); document.body.classList.add('fenster-auf', 'welt-verdeckt'); // die Welt darunter ruht und wird nicht gezeichnet

  const buehne = e.querySelector('.ma-buehne'), nach = (ms, tun) => uhren.push(setTimeout(tun, ms)), halt = () => { uhren.forEach(clearTimeout); uhren = []; };
  const ruck = (weit) => buehne.animate?.([[0, 0], [-weit, weit * 0.7], [weit * 0.8, -weit * 0.6], [-weit * 0.4, weit * 0.3], [0, 0]].map(([x, y]) => ({ transform: `translate(${x}px, ${y}px)` })), { duration: Z.ruckMs });
  const ende = () => { if (stufe === 'ende') return; halt(); stufe = 'ende'; e.className = 'ma los ende'; if (tastatur) e.querySelector('.ma-los').focus({ preventScroll: true }); };
  function show() {
    if (stufe !== 'sturm') return;
    halt(); stufe = 'show'; e.className = 'ma los'; spielen('matchPosaune');
    nach(Z.bandMs + Z.einschlagMs, () => { spielen('matchGetroffen'); ruck(6); });
    FIGUREN.forEach(([, klang], i) => nach(Z.figurAbMs + i * Z.figurAlleMs + Z.einschlagMs, () => { spielen(klang); spielen('matchGetroffen'); ruck(9); }));
    nach(Z.logoMs - 350, () => spielen('matchMauerfall')); // der Einsturz kommt darin nach 0,35 s
    nach(Z.logoMs + Z.einschlagMs, () => { ruck(16); try { navigator.vibrate?.(60); } catch { /* iPhone: nichts */ } });
    nach(Z.fussMs + 700, ende);
  }
  const weg = (dann) => { halt(); window.removeEventListener('keydown', taste, true); e.remove(); offen = false; document.body.classList.remove('fenster-auf', 'welt-verdeckt'); dann?.(); };
  const taste = (k) => { tastatur = true; if (k.key === 'Escape') { k.preventDefault(); k.stopPropagation(); if (stufe === 'ende') weg(zu); else ende(); } else if (k.key === 'Enter' && stufe !== 'ende') { k.preventDefault(); if (stufe === 'sturm') show(); else ende(); } };
  window.addEventListener('keydown', taste, true);
  let seit = 0; // ein Doppeltipp auf den Sturm soll die Show nicht gleich überspringen
  e.addEventListener('click', (k) => {
    if (k.target.closest('.ma-los')) { spielen('matchLos'); weg(los); } else if (k.target.closest('.ma-spaeter')) { spielen('tipp'); weg(zu); } else if (stufe === 'sturm') { seit = Date.now(); show(); } else if (Date.now() - seit > Z.ueberspringenAbMs) ende();
  });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) ende(); else nach(Z.vonSelbstMs, show); // wer nicht tippt, sieht sie trotzdem, dann ohne Ton
}
