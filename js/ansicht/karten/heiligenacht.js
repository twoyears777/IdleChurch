// ANSICHT: Weihnachtsaktion „Die Heilige Nacht“ (ab 1.24.0, Wunsch Lukas 24.12.2026). Logik: js/logik/heiligenacht.js.
// Ein Fenster mit vier Seiten: krippe (Szene, Weg der Weisen, Geschenke), geschenk (Paket antippen), auftritt (wer da ist),
// gruss (Weihnachtskarte). Bilder sind fertig gerendert (werkzeuge/heiligenacht/), bewegt wird nur per CSS.
// Keine eigenen Texte (TEXTE.heiligenacht), Farben (design/elemente-17s-heiligenacht.css) oder Spielwerte.
import { TEXTE } from '../../inhalte/texte.js';
import { HEILIGENACHT } from '../../inhalte/heiligenacht.js';
import { SYMBOLE } from '../../../design/aussehen.js';
import { ASSETS, bild } from '../../../design/assets.js';
import { HEILIGENACHT_SZENE } from '../../../design/heiligenacht.js';
import {
  STERNE_ALLE, FIGUREN_ALLE, figurenDa, geschenkeStand, weiseStand, heiligenachtStand, heiligenachtRestMs, krippeKomplett,
} from '../../logik/heiligenacht.js';
import { zahl, esc } from '../format.js';
import { fenster, kartenAktualisieren } from './fenster.js';

const A = ASSETS.heiligenacht;
const lage = ([l, o, b, h]) => `left:${l}%;top:${o}%;width:${b}%;height:${h}%`;

export function heiligenachtOeffnen(ebene, zustand, aktionen, daten) {
  fenster(ebene, 'heiligenacht', daten, '', aktionen);
  kartenAktualisieren(zustand);
}

// Knopf auf der Startseite (rechts unter Pass und Event), mit Zahl, wenn etwas wartet
export function heiligenachtKnopfBauen(beiTippen) {
  const k = document.createElement('button');
  k.className = 'heiligenacht-knopf';
  k.hidden = true;
  k.innerHTML = `<span class="hn-knopf-bild">${bild(A('knopf'), '')}</span><span class="hn-knopf-zahl" hidden></span>`;
  k.setAttribute('aria-label', TEXTE.heiligenacht.titel);
  k.addEventListener('click', beiTippen);
  document.body.appendChild(k);
  return k;
}
export function heiligenachtKnopfZeigen(k, sichtbar, offen) {
  if (k.hidden === sichtbar) k.hidden = !sichtbar;
  const z = k.lastElementChild, text = String(offen);
  if (z.hidden !== !offen) z.hidden = !offen;
  if (offen && z.textContent !== text) z.textContent = text;
}

// Streuung hier ausgerechnet: CSS mod() gibt es erst ab iOS 15.4
const schnee = (n) => `<span class="hn-schnee" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i style="--l:${(i * 37) % 100}%;--o:${(i * 29) % 90}%;--g:${4 + (i % 3) * 2}px;--d:${7 + (i * 5) % 6}s;--w:${(i * -1.3).toFixed(1)}s"></i>`).join('')}</span>`;

function szeneHtml(zustand, neu) {
  const da = new Set(figurenDa(zustand));
  const figuren = Object.entries(HEILIGENACHT_SZENE.ebenen).filter(([n]) => da.has(n)).map(([n, l]) => {
    const i = neu.indexOf(n);
    return `<span class="hn-figur f-${n}${i >= 0 ? ' neu' : ''}" style="${lage(l)};--i:${Math.max(0, i)}">${bild(A('figur-' + n), '')}</span>`;
  }).join('');
  return `<div class="hn-szene" role="img" aria-label="${esc(TEXTE.heiligenacht.bild)}">
    <div class="hn-bild">${bild(A('hintergrund'), '', 'hn-grund')}
      <span class="hn-stern" style="${lage(HEILIGENACHT_SZENE.stern)}">${bild(A('stern'), '')}</span>${figuren}</div>
    ${schnee(12)}</div>`;
}

function wegHtml(zustand) {
  const T = TEXTE.heiligenacht;
  const s = heiligenachtStand(zustand), weise = weiseStand(zustand);
  const bereit = weise.some((w) => w.zustand === 'bereit');
  const sterne = Array.from({ length: STERNE_ALLE }, (_, i) => {
    const w = weise.find((x) => x.sterne === i + 1);
    const an = i < s.sterne ? ' an' : '';
    if (!w) return `<i class="hn-punkt${an}"></i>`;
    return `<button class="hn-weiser ${w.zustand}" data-hn-weiser="${w.id}" aria-label="${esc(T.weiser[w.id])}"${w.zustand === 'bereit' ? '' : ' disabled'}>${bild(A(w.id + '-klein'), '')}</button>`;
  }).join('');
  return `<section class="hn-weg"><div class="hn-weg-kopf"><b>${esc(T.weg)}</b><span>${esc(T.sterne(s.sterne, STERNE_ALLE))}</span></div>
    <div class="hn-pfad">${sterne}</div>
    <p>${esc(bereit ? T.wegDa : s.sterne >= STERNE_ALLE ? T.wegFertig : T.wegText)}</p></section>`;
}

function geschenkeHtml(zustand) {
  const T = TEXTE.heiligenacht;
  return `<div class="hn-geschenke">${geschenkeStand(zustand).map((g) => {
    const unten = g.zustand === 'bereit' ? T.auspacken : g.zustand === 'ausgepackt' ? T.offen : g.tage <= 1 ? T.morgen : T.uebermorgen;
    return `<button class="hn-geschenk ${g.zustand}" data-hn-geschenk="${g.id}"${g.zustand === 'bereit' ? '' : ' disabled'}>
      <b>${esc(T.tag(g.tag))}</b><span class="hn-paket-klein">${bild(A(`paket-${g.paket}-klein`), '')}</span><small>${esc(unten)}</small></button>`;
  }).join('')}</div>`;
}

function krippeHtml(zustand, daten) {
  const T = TEXTE.heiligenacht;
  const da = figurenDa(zustand).length, komplett = krippeKomplett(zustand);
  return `${szeneHtml(zustand, daten.neu || [])}
    <div class="hn-unten"><div class="hn-stand"><b>${esc(komplett ? T.komplett : T.figuren(da, FIGUREN_ALLE))}</b><span>${esc(T.rest(heiligenachtRestMs()))}</span></div>
      ${geschenkeHtml(zustand)}${wegHtml(zustand)}
      <p class="hn-preis">${esc(komplett ? T.hintergrundDa : T.hintergrund)}</p>
      ${da > 0 ? `<button class="segen-knopf hn-breit" data-hn-gruss>${SYMBOLE.teilen} ${esc(T.gruss)}</button>` : ''}</div>`;
}

function geschenkHtml(daten) {
  const T = TEXTE.heiligenacht;
  const g = HEILIGENACHT.geschenke.find((x) => x.id === daten.id);
  const n = daten.tipps;
  // zwei gleiche Animationen im Wechsel (a/b), damit sie bei jedem Tippen neu startet
  return `<button class="hn-buehne tipp-${Math.min(n, HEILIGENACHT.tippsBisOffen)} ${n % 2 ? 'a' : 'b'}${daten.offen ? ' springt' : ''}" data-hn-tippen aria-label="${esc(T.tippen)}">
      ${schnee(10)}<span class="hn-schein"></span>
      <span class="hn-paket"><span class="hn-teil unten">${bild(A(`paket-${g.paket}-unten`), '')}</span><span class="hn-licht"></span><span class="hn-teil deckel">${bild(A(`paket-${g.paket}-deckel`), '')}</span></span>
      <span class="hn-ansage"><b>${esc(T.geschenkTitel[g.id])}</b><small>${esc(n === 0 ? T.tippen : T.tippenNochmal[Math.min(n, T.tippenNochmal.length) - 1])}</small></span></button>`;
}

function auftrittHtml(daten) {
  const T = TEXTE.heiligenacht;
  const g = HEILIGENACHT.geschenke.find((x) => x.id === daten.id);
  const t = T.auftritt[daten.id], r = daten.ergebnis;
  const lohn = [r.segen > 0 ? `<span>${SYMBOLE.segen} +${zahl(r.segen)}</span>` : '', r.spenden > 0 ? `<span>${SYMBOLE.spenden} +${zahl(r.spenden)}</span>` : ''].join('');
  return `<div class="hn-buehne auftritt">${schnee(10)}<span class="hn-schein"></span>
      <span class="hn-konfetti" aria-hidden="true">${Array.from({ length: 18 }, (_, i) => `<i style="--w:${i * 137.5}deg;--weit:${120 + (i % 4) * 26}px"></i>`).join('')}</span>
      <span class="hn-auftritt${g ? '' : ' einzeln'}">${bild(A('auftritt-' + (g?.auftritt || daten.id)), '')}</span>
      <span class="hn-ansage"><b>${esc(t.titel)}</b><small>${esc(t.text)}</small></span>
      ${lohn ? `<span class="hn-lohn">${lohn}</span>` : ''}
      <button class="segen-knopf hn-breit" data-hn-weiter>${esc(T.weiter)}</button></div>`;
}

function grussHtml(daten) {
  const T = TEXTE.heiligenacht;
  const flaeche = `<div class="hn-karte${daten.datei ? '' : ' leer'}"><canvas width="${HEILIGENACHT_SZENE.breite}" height="${HEILIGENACHT_SZENE.hoehe}" role="img" aria-label="${esc(T.grussTitel)}"></canvas>
    <span>${esc(daten.datei ? '' : daten.fehler ? T.grussFehler : T.grussLaedt)}</span></div>`;
  return `<div class="hn-unten hn-gruss"><h3>${esc(T.grussTitel)}</h3><p>${esc(T.grussText)}</p>${flaeche}
    <button class="segen-knopf hn-breit" data-hn-senden${daten.datei ? '' : ' disabled'}>${SYMBOLE.teilen} ${esc(T.grussSenden)}</button>
    <button class="hn-zurueck" data-hn-weiter>${esc(T.grussZurueck)}</button></div>`;
}

export function heiligenachtHtml(zustand, daten) {
  const T = TEXTE.heiligenacht;
  const seite = daten.phase === 'geschenk' ? geschenkHtml(daten) : daten.phase === 'auftritt' ? auftrittHtml(daten)
    : daten.phase === 'gruss' ? grussHtml(daten) : krippeHtml(zustand, daten);
  return `<header class="hn-kopf"><h2>${esc(T.titel)}</h2><button class="schliessen" aria-label="${esc(T.schliessen)}">${SYMBOLE.schliessen}</button></header>
    <div class="hn-seite s-${daten.phase}" data-seite="${daten.phase}">${seite}</div>`;
}

export const grussLeinwand = () => document.querySelector('.hn-karte canvas');

// Klicks im Fenster (aus fenster.js). Rückgabe: true = erledigt
export function heiligenachtKlick(e, aktionen) {
  const treffer = (s) => e.target.closest(s);
  const g = treffer('[data-hn-geschenk]'), w = treffer('[data-hn-weiser]');
  if (g) { if (!g.disabled) aktionen.heiligenachtGeschenk(g.dataset.hnGeschenk); return true; }
  if (w) { if (!w.disabled) aktionen.heiligenachtWeiser(w.dataset.hnWeiser); return true; }
  if (treffer('[data-hn-tippen]')) { aktionen.heiligenachtTippen(); return true; }
  if (treffer('[data-hn-weiter]')) { aktionen.heiligenachtWeiter(); return true; }
  if (treffer('[data-hn-gruss]')) { aktionen.heiligenachtGruss(); return true; }
  if (treffer('[data-hn-senden]')) { aktionen.heiligenachtSenden(); return true; }
  return false;
}
