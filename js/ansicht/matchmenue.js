// ANSICHT: Match-Spiel (ab 1.26.0) – Bühne, Anzeige während der Runde (Daumenkreise, Ansagen) und die Menüs davor und danach.
// Texte: js/inhalte/texte/match.js, Aussehen: design/elemente-17t-match.css. Gezeichnet wird in js/ansicht/match.js.
import { TEXTE } from '../inhalte/texte.js';
import { ASSETS } from '../../design/assets.js';
import { MATCH_BILD, MATCH_BEDIENUNG } from '../../design/match.js';
import { esc } from './format.js';

const A = ASSETS.match;
const T = TEXTE.match;
// Zeichen auf den Knöpfen: Angriff und Spezial je Figur
const ZEICHEN = { mose: ['welle', 'saeule'], paulus: ['hering', 'zelt'] };

export function matchBuehneBauen(eltern) {
  const e = document.createElement('div');
  e.className = 'mt-buehne';
  e.innerHTML = `<canvas data-mt-bild></canvas>
    <div class="mt-hud" data-mt-hud hidden>
      <div class="mt-oben"><button class="mt-pause" data-mt-pause aria-label="${esc(T.pauseLabel)}"><i></i><i></i></button>
        <span class="mt-uebrig" data-mt-uebrig></span><span class="mt-manna"><img src="${A('manna')}" alt=""><b data-mt-manna>0</b></span></div>
      <div class="mt-ansage" data-mt-ansage aria-live="polite"></div>
      <div class="mt-stick links" data-mt-links><i></i></div><div class="mt-stick rechts" data-mt-rechts><i><span class="mt-zeichen" data-mt-angriff></span></i></div>
      <div class="mt-spezial" data-mt-spezial aria-label="${esc(T.spezialLabel)}"><span class="mt-fuellung" data-mt-fuellung></span><span class="mt-zeichen" data-mt-spezialbild></span></div>
      <div class="mt-hilfe links" data-mt-hilfel hidden>${esc(T.hilfeLaufen)}</div><div class="mt-hilfe rechts" data-mt-hilfer hidden>${esc(T.hilfeZielen)}</div>
    </div>
    <div class="mt-ebene" data-match-ebene></div>`;
  eltern.append(e);
  const teil = (n) => e.querySelector(`[data-mt-${n}]`);
  return { wurzel: e, leinwand: teil('bild'), hud: teil('hud'), ebene: e.querySelector('[data-match-ebene]'), uebrig: teil('uebrig'), manna: teil('manna'), ansage: teil('ansage'),
    links: teil('links'), rechts: teil('rechts'), angriff: teil('angriff'), spezial: teil('spezial'), fuellung: teil('fuellung'), spezialbild: teil('spezialbild'), hilfeL: teil('hilfel'), hilfeR: teil('hilfer'), pause: teil('pause') };
}

// Bühne immer quer: Hält das Handy hochkant fest, wird sie um 90 Grad gedreht. → { breite, hoehe, gedreht }
export function matchBuehneMessen(b) {
  const gedreht = innerHeight > innerWidth;
  const luecke = gedreht ? parseFloat(document.documentElement.style.getPropertyValue('--luecke-unten')) || 0 : 0; // js/system/bildschirm.js
  const breite = gedreht ? innerHeight + luecke : innerWidth, hoehe = gedreht ? innerWidth : innerHeight;
  b.wurzel.style.width = `${breite}px`; b.wurzel.style.height = `${hoehe}px`;
  b.wurzel.classList.toggle('gedreht', gedreht);
  b.wurzel.style.transform = gedreht ? `translateX(${hoehe}px) rotate(90deg)` : 'none';
  b.wurzel.style.setProperty('--mt-e', `${Math.min(1.5, hoehe / 390)}`);
  return { breite, hoehe, gedreht };
}

const bogen = (id) => `<span class="mt-figur" style="background-image:url(${A(id)})"></span>`;
const setzen = (e, text) => { if (e.textContent !== text) e.textContent = text; };

export function matchHudStart(b, art) {
  const [a, s] = ZEICHEN[art];
  b.angriff.className = `mt-zeichen ${a}`; b.angriff.style.backgroundImage = `url(${A(a)})`;
  b.spezialbild.className = `mt-zeichen ${s}`; b.spezialbild.style.backgroundImage = `url(${A(s)})`;
  b.ansage.textContent = ''; b.hud.hidden = false; b.ebene.innerHTML = ''; b.ebene.classList.remove('an');
}

let ansageBis = 0;
export function matchAnsage(b, text, art = '', ms = MATCH_BILD.dauer.hinweisMs) {
  ansageBis = performance.now() + ms;
  if (b.ansage.textContent === text) return;
  b.ansage.textContent = text; b.ansage.className = `mt-ansage ${art}`;
  void b.ansage.offsetWidth; b.ansage.classList.add('da');
}

// Jedes Bild: nur schreiben, was sich geändert hat
export function matchHudZeigen(b, z, stand, hilfe) {
  const ich = z.p[0], w = z.w, voll = Math.min(1, ich.spezial / w.spezial.treffer);
  setzen(b.uebrig, T.uebrig(z.p.filter((p) => !p.platz || p.platz === 1).length)); setzen(b.manna, String(ich.manna));
  const grad = `${Math.round(voll * 100)}%`;
  if (b.fuellung.style.height !== grad) b.fuellung.style.height = grad;
  if (b.spezial.classList.contains('bereit') !== voll >= 1) b.spezial.classList.toggle('bereit', voll >= 1);
  for (const [e, s] of [[b.links, stand.lauf && !stand.lauf.taste ? stand.lauf : null], [b.rechts, stand.ziel && !stand.ziel.spezial ? stand.ziel : null]]) {
    if (e.classList.contains('an') !== !!s) e.classList.toggle('an', !!s);
    const ort = s ? `translate(${s.x0}px, ${s.y0}px)` : '', knauf = s ? `translate(${Math.max(-MATCH_BEDIENUNG.radius, Math.min(MATCH_BEDIENUNG.radius, s.dx))}px, ${Math.max(-MATCH_BEDIENUNG.radius, Math.min(MATCH_BEDIENUNG.radius, s.dy))}px)` : '';
    if (e.style.transform !== ort) e.style.transform = ort;
    if (e.firstElementChild.style.transform !== knauf) e.firstElementChild.style.transform = knauf;
  }
  if (b.hilfeL.hidden === hilfe) { b.hilfeL.hidden = !hilfe; b.hilfeR.hidden = !hilfe; }
  if (ansageBis && performance.now() > ansageBis) { ansageBis = 0; b.ansage.classList.remove('da'); b.ansage.textContent = ''; }
}

export const spezialMitte = (b) => [b.spezial.offsetLeft + b.spezial.offsetWidth / 2, b.spezial.offsetTop + b.spezial.offsetHeight / 2];

// ---------- Menüs ----------
function zeigen(b, html, klasse, knoepfe) {
  b.ebene.className = `mt-ebene an ${klasse}`; b.ebene.innerHTML = html;
  for (const [name, tun] of Object.entries(knoepfe)) for (const k of b.ebene.querySelectorAll(`[data-${name}]`)) k.addEventListener('click', () => tun(k.dataset[name]));
}

export function matchHinweis(b, text, beiKirche) {
  b.hud.hidden = true;
  zeigen(b, `<div class="mt-kasten"><h1>${esc(T.titel)}</h1><p>${esc(text)}</p>${beiKirche ? `<div class="mt-knoepfe"><button class="mt-knopf leise" data-kirche>${esc(T.kirche)}</button></div>` : ''}</div>`, 'hinweis', { kirche: beiKirche });
}

export function matchStartZeigen(b, { figur, stand, figuren, bots }, { los, waehlen, kirche }) {
  b.hud.hidden = true;
  const karten = figuren.map((id) => `<button class="mt-karte${id === figur ? ' an' : ''}" data-waehlen="${id}" aria-pressed="${id === figur}">${bogen(id)}
    <span class="mt-karte-text"><b>${esc(T.figuren[id].name)}</b><span>${esc(T.figuren[id].angriff)}</span><span>${esc(T.figuren[id].spezial)}</span></span></button>`).join('');
  zeigen(b, `<div class="mt-start"><div class="mt-links"><span class="mt-test">${esc(T.test)}</span><h1>${esc(T.titel)}</h1><p>${esc(T.regel)}</p>
      <p class="mt-bilanz">${esc(T.gegner(bots))}<br>${esc(T.bilanz(stand.runden, stand.siege))}</p>
      <div class="mt-knoepfe"><button class="mt-knopf" data-los>${esc(T.los)}</button><button class="mt-knopf leise" data-kirche>${esc(T.kirche)}</button></div></div>
    <div class="mt-karten">${karten}</div></div>`, 'start', { los, waehlen, kirche });
}

export function matchPauseZeigen(b, { weiter, kirche }) {
  zeigen(b, `<div class="mt-kasten"><h1>${esc(T.pause)}</h1><div class="mt-knoepfe"><button class="mt-knopf" data-weiter>${esc(T.weiter)}</button><button class="mt-knopf leise" data-kirche>${esc(T.kirche)}</button></div></div>`, 'pause', { weiter, kirche });
}
export const matchMenueZu = (b) => { b.ebene.className = 'mt-ebene'; b.ebene.innerHTML = ''; };

export function matchEndeZeigen(b, { platz, von, ko, manna, sek, stand }, { nochmal, waehlen, kirche }) {
  b.hud.hidden = true;
  const wert = (name, w) => `<span class="mt-wert"><b>${esc(String(w))}</b><span>${esc(name)}</span></span>`;
  zeigen(b, `<div class="mt-kasten ende${platz === 1 ? ' sieg' : ''}"><h1>${esc(platz === 1 ? T.sieg : T.platz(platz, von))}</h1><p>${esc(T.trost[platz] || T.trost.sonst)}</p>
    <div class="mt-werte">${wert(T.werte.ko, ko)}${wert(T.werte.manna, manna)}${wert(T.werte.dauer, T.sekunden(sek))}</div>
    <p class="mt-bilanz">${esc(T.bilanz(stand.runden, stand.siege))}</p>
    <div class="mt-knoepfe"><button class="mt-knopf" data-nochmal>${esc(T.nochmal)}</button><button class="mt-knopf leise" data-waehlen>${esc(T.waehlen)}</button><button class="mt-knopf leise" data-kirche>${esc(T.kirche)}</button></div></div>`, 'ende', { nochmal, waehlen, kirche });
}
